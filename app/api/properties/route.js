import { NextResponse } from 'next/server';
import { auth } from '../../../lib/auth';
import connectDB from '../../../lib/mongodb';
import Property from '../../../models/Property';
import User from '../../../models/User';

// GET /api/properties - Get all properties with filtering
export async function GET(request) {
  try {
    console.log('GET /api/properties called');
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 12;
    const skip = (page - 1) * limit;
    
    console.log('Query params:', { page, limit, skip });

    // Build filter object
    const filter = {};
    
    // Search by title or description
    const search = searchParams.get('search');
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by type
    const type = searchParams.get('type');
    if (type) {
      filter.type = type;
    }

    // Filter by status
    const status = searchParams.get('status');
    if (status) {
      filter.status = status;
    }

    // Filter by price range
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }

    // Filter by bedrooms
    const bedrooms = searchParams.get('bedrooms');
    if (bedrooms) {
      filter.bedrooms = parseInt(bedrooms);
    }

    // Filter by bathrooms
    const bathrooms = searchParams.get('bathrooms');
    if (bathrooms) {
      filter.bathrooms = parseInt(bathrooms);
    }

    // Sort options
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 1 : -1;
    const sort = { [sortBy]: sortOrder };

    const properties = await Property.find(filter)
      .populate('owner', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Property.countDocuments(filter);
    
    console.log('Found properties:', properties.length);
    console.log('Total count:', total);

    return NextResponse.json({
      properties,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get properties error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/properties - Create new property
export async function POST(request) {
  try {
    const session = await auth();
    console.log('Session in POST:', session); // Debug log
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Please login to access this resource' },
        { status: 401 }
      );
    }

    const propertyData = await request.json();
    console.log('Property data received:', propertyData); // Debug log

    // Validation - check for nested address object
    const requiredFields = ['title', 'description', 'price', 'type', 'area'];
    for (const field of requiredFields) {
      if (!propertyData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }

    // Validate address object
    if (!propertyData.address || typeof propertyData.address !== 'object') {
      console.log('Address validation failed:', propertyData.address);
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    const addressFields = ['street', 'city', 'state', 'zipCode'];
    for (const field of addressFields) {
      if (!propertyData.address[field]) {
        console.log(`Address field missing: ${field}`, propertyData.address);
        return NextResponse.json(
          { error: `Address ${field} is required` },
          { status: 400 }
        );
      }
    }

    await connectDB();

    // Ensure numeric fields are properly converted
    const cleanPropertyData = {
      title: propertyData.title,
      description: propertyData.description,
      price: parseFloat(propertyData.price),
      type: propertyData.type,
      status: propertyData.status,
      bedrooms: parseInt(propertyData.bedrooms),
      bathrooms: parseInt(propertyData.bathrooms),
      area: parseFloat(propertyData.area),
      address: propertyData.address,
      amenities: propertyData.amenities || [],
      images: propertyData.images || [],
      owner: session.user.id,
      isActive: true
      // Removed location field to avoid geo index error
    };

    console.log('Creating property with data:', cleanPropertyData);

    const property = new Property(cleanPropertyData);

    console.log('Property model created, attempting to save...');
    const savedProperty = await property.save();
    console.log('Property saved successfully:', savedProperty._id);

    // Add property to user's properties array
    await User.findByIdAndUpdate(
      session.user.id,
      { $push: { properties: savedProperty._id } }
    );

    const populatedProperty = await Property.findById(savedProperty._id)
      .populate('owner', 'name email phone');

    return NextResponse.json(
      { 
        message: 'Property created successfully',
        property: populatedProperty
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Create property error:', error);
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
