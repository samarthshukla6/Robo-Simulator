import { getAccessToken } from '@auth0/nextjs-auth0';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    // Get the access token
    const res = NextResponse.next();
    const { accessToken } = await getAccessToken(req, res);
    
    if (!accessToken) {
      console.log('=== PROFILE API ERROR ===');
      console.log('No access token available');
      console.log('=========================');
      
      return NextResponse.json(
        { 
          error: 'Not authenticated',
          message: 'Please log in to access your profile'
        },
        { status: 401 }
      );
    }

    // Get FastAPI base URL from environment variable
    const fastApiBaseUrl = process.env.FASTAPI_BASE_URL || process.env.NEXT_PUBLIC_FASTAPI_BASE_URL;
    
    if (!fastApiBaseUrl) {
      console.error('=== PROFILE API ERROR ===');
      console.error('FASTAPI_BASE_URL not configured in environment variables');
      console.error('=========================');
      
      return NextResponse.json(
        { 
          error: 'Server configuration error',
          message: 'FastAPI base URL not configured. Please set FASTAPI_BASE_URL in .env.local'
        },
        { status: 500 }
      );
    }

    // Construct the full API endpoint URL
    const profileApiUrl = `${fastApiBaseUrl}/api/v1/user/my-profile`;
    
    console.log('=== FETCHING USER PROFILE ===');
    console.log('API URL:', profileApiUrl);
    console.log('Token (first 50 chars):', accessToken.substring(0, 50) + '...');
    console.log('=============================');

    // Make request to FastAPI endpoint
    const response = await fetch(profileApiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Check content type before parsing
    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      // If not JSON, read as text (might be HTML error page)
      const text = await response.text();
      console.error('=== PROFILE API ERROR (Non-JSON Response) ===');
      console.error('Status:', response.status);
      console.error('Content-Type:', contentType);
      console.error('Response (first 500 chars):', text.substring(0, 500));
      console.error('============================================');
      
      return NextResponse.json(
        { 
          error: 'Failed to fetch profile',
          status: response.status,
          message: 'Server returned non-JSON response. Check issuer configuration.',
          details: text.substring(0, 200)
        },
        { status: response.status }
      );
    }

    if (!response.ok) {
      console.error('=== PROFILE API ERROR ===');
      console.error('Status:', response.status);
      console.error('Response:', data);
      console.error('=========================');
      
      return NextResponse.json(
        { 
          error: 'Failed to fetch profile',
          status: response.status,
          details: data
        },
        { status: response.status }
      );
    }

    console.log('=== PROFILE FETCHED SUCCESSFULLY ===');
    console.log('User ID:', data.id);
    console.log('Email:', data.email);
    console.log('Name:', data.name);
    console.log('====================================');

    return NextResponse.json(data);
  } catch (error) {
    console.error('=== PROFILE API ERROR ===');
    console.error('Error:', error);
    console.error('=========================');
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch user profile',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

