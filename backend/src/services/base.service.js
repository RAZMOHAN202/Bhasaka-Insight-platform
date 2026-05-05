/**
 * BaseService
 * A generic CRUD service that model-specific services can extend.
 * Keeps controllers thin and business logic centralized.
 */
class BaseService {
  constructor(model) {
    this.model = model;
  }

  async findAll(filter = {}, options = {}) {
    const { page = 1, limit = 20, sort = { createdAt: -1 }, select = '' } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.model.find(filter).select(select).sort(sort).skip(skip).limit(limit),
      this.model.countDocuments(filter),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id) {
    return this.model.findById(id);
  }

  async create(payload) {
    return this.model.create(payload);
  }

  async updateById(id, payload) {
    return this.model.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }
}

module.exports = BaseService;
