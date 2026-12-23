const Issue = require('../models/Issue');

const getIssues = async (req, res, next) => {
  try {
    const { category, status, search } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (status && status !== 'All') filter.status = status;
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.address': new RegExp(search, 'i') },
      ];
    }

    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name role')
      .populate('comments.user', 'name role')
      .sort({ createdAt: -1 });

    res.json(issues);
  } catch (err) {
    next(err);
  }
};

const createIssue = async (req, res, next) => {
  try {
    const { title, description, category, address, lat, lng } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';

    const issue = await Issue.create({
      title,
      description,
      category,
      image,
      location: {
        address,
        lat: lat ? Number(lat) : undefined,
        lng: lng ? Number(lng) : undefined,
      },
      reportedBy: req.user._id,
    });

    const populated = await issue.populate('reportedBy', 'name role');
    const io = req.app.get('io');
    if (io) io.emit('issue:created', populated);

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const isOwner = issue.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed to update this issue' });
    }

    if (req.body.title !== undefined) issue.title = req.body.title;
    if (req.body.description !== undefined) issue.description = req.body.description;
    if (req.body.category !== undefined) issue.category = req.body.category;
    if (isAdmin && req.body.status !== undefined) issue.status = req.body.status;
    if (isAdmin && req.body.assignedTo !== undefined) issue.assignedTo = req.body.assignedTo;

    await issue.save();
    const populated = await issue.populate('reportedBy', 'name role');

    const io = req.app.get('io');
    if (io) io.emit('issue:updated', populated);

    res.json(populated);
  } catch (err) {
    next(err);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const isOwner = issue.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed to delete this issue' });
    }

    await issue.deleteOne();
    const io = req.app.get('io');
    if (io) io.emit('issue:deleted', { id: req.params.id });

    res.json({ message: 'Issue deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

const toggleUpvote = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const userId = req.user._id.toString();
    const exists = issue.upvotes.some((id) => id.toString() === userId);
    issue.upvotes = exists
      ? issue.upvotes.filter((id) => id.toString() !== userId)
      : [...issue.upvotes, req.user._id];

    await issue.save();
    res.json(issue);
  } catch (err) {
    next(err);
  }
};

const addComment = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.comments.push({ user: req.user._id, text: req.body.text });
    await issue.save();
    const populated = await issue.populate('comments.user', 'name role');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getIssues,
  createIssue,
  updateIssue,
  deleteIssue,
  toggleUpvote,
  addComment,
};