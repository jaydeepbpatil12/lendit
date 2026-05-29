const Item = require('../models/Item');
const User = require('../models/User');

/**
 * @desc    Get all available items (optional ?status=sale|rent & ?search=)
 *          Items with status='both' appear in both sale and rent filters
 * @route   GET /api/items
 * @access  Public
 */
const getItems = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = { isAvailable: true };

    if (status === 'sale') {
      query.status = { $in: ['sale', 'both'] };
    } else if (status === 'rent') {
      query.status = { $in: ['rent', 'both'] };
    }

    if (search) query.$text = { $search: search };

    const items = await Item.find(query)
      .populate('owner', 'name department university avatar')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get a single item by ID
 * @route   GET /api/items/:id
 * @access  Public
 */
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name email phone department university avatar');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create a new item listing
 * @route   POST /api/items
 * @access  Private
 */
const createItem = async (req, res) => {
  console.log('POST /api/items — body keys:', Object.keys(req.body), '| images count:', req.body.images?.length);
  const { title, description, salePrice, rentPrice, images, status, category } = req.body;

  // Validate images
  if (!images || images.length < 2 || images.length > 4) {
    return res.status(400).json({ message: 'Please upload between 2 and 4 product photos.' });
  }

  // Validate prices based on status
  if ((status === 'sale' || status === 'both') && (salePrice == null || isNaN(salePrice) || Number(salePrice) < 0)) {
    return res.status(400).json({ message: 'A valid selling price (₹) is required.' });
  }
  if ((status === 'rent' || status === 'both') && (rentPrice == null || isNaN(rentPrice) || Number(rentPrice) < 0)) {
    return res.status(400).json({ message: 'A valid rent per day (₹) is required.' });
  }

  try {
    const legacyPrice = status === 'rent' ? Number(rentPrice) : Number(salePrice);

    const item = await Item.create({
      title,
      description,
      salePrice:  salePrice  != null ? Number(salePrice)  : null,
      rentPrice:  rentPrice  != null ? Number(rentPrice)  : null,
      price:      legacyPrice,
      images,
      imageUrl:   images[0] || '',
      status,
      category:   category || 'Other',
      owner:      req.user._id,
    });
    console.log('Item created:', item._id);
    res.status(201).json(item);
  } catch (error) {
    console.error('createItem error:', error.message);
    res.status(400).json({ message: error.message });
  }
};

/**
 * @desc    Update an item listing (owner only)
 * @route   PUT /api/items/:id
 * @access  Private
 */
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized to update this item' });

    // Re-derive legacy price if prices changed
    const { salePrice, rentPrice, status, images } = req.body;

    if (images && (images.length < 2 || images.length > 4)) {
      return res.status(400).json({ message: 'Please keep between 2 and 4 product photos.' });
    }

    const updateData = { ...req.body };
    if (salePrice != null || rentPrice != null) {
      const resolvedStatus = status || item.status;
      updateData.price = resolvedStatus === 'rent'
        ? Number(rentPrice ?? item.rentPrice)
        : Number(salePrice ?? item.salePrice);
    }
    if (images && images.length > 0) {
      updateData.imageUrl = images[0];
    }

    const updated = await Item.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * @desc    Delete an item listing (owner only)
 * @route   DELETE /api/items/:id
 * @access  Private
 */
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized to delete this item' });

    await item.deleteOne();
    res.json({ message: 'Item removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all items listed by the logged-in user (optional ?status=)
 * @route   GET /api/items/my-listings
 * @access  Private
 */
const getMyListings = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { owner: req.user._id };
    if (status && ['sale', 'rent', 'both'].includes(status)) query.status = status;
    const items = await Item.find(query).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get platform-wide stats (students, items listed, colleges)
 * @route   GET /api/items/stats
 * @access  Public
 */
const getStats = async (req, res) => {
  try {
    const [totalStudents, totalItems, colleges] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      User.distinct('university', { university: { $ne: '' } }),
    ]);

    res.json({
      students: totalStudents,
      itemsListed: totalItems,
      colleges: colleges.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getItems, getItemById, createItem, updateItem, deleteItem, getMyListings, getStats };
