import { asyncHandler } from "../utils/asyncHandler.js";

export const createCrudController = (Model, searchableFields = [], populatePaths = "") => ({
  list: asyncHandler(async (req, res) => {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
    const search = req.query.search?.trim();
    const status = req.query.status?.trim();
    const filter = {};

    if (search && searchableFields.length) {
      filter.$or = searchableFields.map((field) => ({ [field]: new RegExp(search, "i") }));
    }
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Model.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(populatePaths),
      Model.countDocuments(filter)
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  }),
  create: asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);
    res.status(201).json(item);
  }),
  get: asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id).populate(populatePaths);
    if (!item) return res.status(404).json({ message: "Resource not found" });
    res.json(item);
  }),
  update: asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Resource not found" });
    res.json(item);
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Resource not found" });
    res.status(204).send();
  })
});
