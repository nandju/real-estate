import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import connectDB from '../../../../lib/mongodb';
import Property from '../../../../models/Property';
import User from '../../../../models/User';

// GET /api/properties/[id] - Get single property
export async function GET(request, { params }) {
  try {
    await connectDB();

    const property = await Property.findById(params.id)
      .populate('owner', 'name email phone')
      .populate('agent', 'name email phone')
      .populate('enquiries', 'enquirer message status createdAt');

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ property });

  } catch (error) {
    console.error('Get property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/properties/[id] - Update property
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectDB();

    const property = await Property.findById(params.id);

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Check if user owns the property or is admin
    if (property.owner.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Not authorized to update this property' },
        { status: 403 }
      );
    }

    const updateData = await request.json();

    const updatedProperty = await Property.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'name email phone');

    return NextResponse.json({
      message: 'Property updated successfully',
      property: updatedProperty
    });

  } catch (error) {
    console.error('Update property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/properties/[id] - Delete property
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectDB();

    const property = await Property.findById(params.id);

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Check if user owns the property or is admin
    if (property.owner.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Not authorized to delete this property' },
        { status: 403 }
      );
    }

    await Property.findByIdAndDelete(params.id);

    // Remove property from user's properties array
    await User.findByIdAndUpdate(
      property.owner,
      { $pull: { properties: params.id } }
    );

    return NextResponse.json({
      message: 'Property deleted successfully'
    });

  } catch (error) {
    console.error('Delete property error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
