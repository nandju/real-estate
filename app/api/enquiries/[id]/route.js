import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import connectDB from '../../../../lib/mongodb';
import Enquiry from '../../../../models/Enquiry';

// PUT /api/enquiries/[id] - Respond to enquiry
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

    const enquiry = await Enquiry.findById(params.id);

    if (!enquiry) {
      return NextResponse.json(
        { error: 'Enquiry not found' },
        { status: 404 }
      );
    }

    // Check if user is the property owner
    if (enquiry.propertyOwner.toString() !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to respond to this enquiry' },
        { status: 403 }
      );
    }

    const { message, status } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Response message is required' },
        { status: 400 }
      );
    }

    const updatedEnquiry = await Enquiry.findByIdAndUpdate(
      params.id,
      {
        status: status || 'responded',
        response: {
          message,
          respondedAt: new Date(),
          respondedBy: session.user.id
        }
      },
      { new: true }
    ).populate('property', 'title price type address')
     .populate('enquirer', 'name email')
     .populate('propertyOwner', 'name email');

    return NextResponse.json({
      message: 'Response sent successfully',
      enquiry: updatedEnquiry
    });

  } catch (error) {
    console.error('Respond to enquiry error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
