import { NextResponse } from 'next/server';
import { auth } from '../../../lib/auth';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id).select('favorites');
    
    return NextResponse.json({
      favorites: user?.favorites || []
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { propertyId, action } = await request.json();
    
    if (!propertyId || !['add', 'remove'].includes(action)) {
      return NextResponse.json(
        { error: 'Property ID and valid action (add/remove) are required' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findById(session.user.id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (action === 'add') {
      if (!user.favorites.includes(propertyId)) {
        user.favorites.push(propertyId);
      }
    } else {
      user.favorites = user.favorites.filter(id => id.toString() !== propertyId);
    }

    await user.save();

    return NextResponse.json({
      success: true,
      favorites: user.favorites
    });
  } catch (error) {
    console.error('Error updating favorites:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
