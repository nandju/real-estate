import { NextResponse } from 'next/server';
import { auth } from '../../../lib/auth';
import connectDB from '../../../lib/mongodb';
import Enquiry from '../../../models/Enquiry';
import Property from '../../../models/Property';
import User from '../../../models/User';

// GET /api/enquiries - Get user's enquiries
export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'sent' or 'received'

    let filter = {};
    if (type === 'sent') {
      filter.enquirer = session.user.id;
    } else if (type === 'received') {
      filter.propertyOwner = session.user.id;
    } else {
      // Get both sent and received
      filter.$or = [
        { enquirer: session.user.id },
        { propertyOwner: session.user.id }
      ];
    }

    const enquiries = await Enquiry.find(filter)
      .populate('property', 'title price type address')
      .populate('enquirer', 'name email')
      .populate('propertyOwner', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json({ enquiries });

  } catch (error) {
    console.error('Get enquiries error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/enquiries - Create new enquiry
export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const { propertyId, message, contactMethod = 'email' } = await request.json();

    if (!propertyId || !message) {
      return NextResponse.json(
        { error: 'Property ID and message are required' },
        { status: 400 }
      );
    }

    await connectDB();

    // Get property and verify it exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    // Check if user is trying to enquire about their own property
    if (property.owner.toString() === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot enquire about your own property' },
        { status: 400 }
      );
    }

    const enquiry = new Enquiry({
      property: propertyId,
      enquirer: session.user.id,
      propertyOwner: property.owner,
      message,
      contactMethod
    });

    await enquiry.save();

    // Add enquiry to property and users
    await Property.findByIdAndUpdate(
      propertyId,
      { $push: { enquiries: enquiry._id } }
    );

    await User.findByIdAndUpdate(
      session.user.id,
      { $push: { enquiries: enquiry._id } }
    );

    await User.findByIdAndUpdate(
      property.owner,
      { $push: { enquiries: enquiry._id } }
    );

    const populatedEnquiry = await Enquiry.findById(enquiry._id)
      .populate('property', 'title price type address')
      .populate('enquirer', 'name email')
      .populate('propertyOwner', 'name email');

    return NextResponse.json(
      { 
        message: 'Enquiry sent successfully',
        enquiry: populatedEnquiry
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Create enquiry error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
