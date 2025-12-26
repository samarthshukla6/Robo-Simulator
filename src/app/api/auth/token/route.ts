import { getAccessToken } from '@auth0/nextjs-auth0';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const res = NextResponse.next();
    const { accessToken } = await getAccessToken(req, res);
    
    if (!accessToken) {
      // Log to terminal for debugging
      console.log('=== AUTH0 TOKEN RETRIEVAL ===');
      console.log('Status: No access token available');
      console.log('Reason: User may not be authenticated or AUTH0_AUDIENCE not configured');
      console.log('================================');
      
      return NextResponse.json(
        { 
          error: 'Not authenticated or no access token available',
          message: 'Make sure you are logged in and AUTH0_AUDIENCE is set in .env.local'
        },
        { status: 401 }
      );
    }
    
    // Decode JWT to show claims (without verification, just for display)
    let tokenClaims: Record<string, unknown> = {};
    try {
      const parts = accessToken.split('.');
      if (parts.length === 3) {
        const payload = parts[1];
        // Add padding if needed for base64 decoding
        const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
        const decoded = Buffer.from(paddedPayload, 'base64').toString('utf-8');
        tokenClaims = JSON.parse(decoded);
      }
    } catch (decodeError) {
      console.warn('Could not decode token claims:', decodeError);
    }
    
    // Log to terminal for testing
    console.log('=== AUTH0 ACCESS TOKEN ===');
    console.log('Token retrieved successfully!');
    console.log('Token (first 50 chars):', accessToken.substring(0, 50) + '...');
    console.log('Full Token:', accessToken);
    console.log('Token Length:', accessToken.length);
    console.log('\n=== TOKEN CLAIMS ===');
    console.log('Issuer (iss):', tokenClaims.iss);
    console.log('Audience (aud):', tokenClaims.aud);
    console.log('Subject (sub):', tokenClaims.sub);
    console.log('Expires (exp):', tokenClaims.exp, new Date((tokenClaims.exp as number) * 1000).toISOString());
    console.log('Issued At (iat):', tokenClaims.iat, new Date((tokenClaims.iat as number) * 1000).toISOString());
    console.log('Scope (scope):', tokenClaims.scope);
    console.log('All Claims:', JSON.stringify(tokenClaims, null, 2));
    console.log('==========================');
    
    return NextResponse.json({ 
      token: accessToken,
      message: 'Token retrieved successfully. Check server terminal for full token and claims.',
      tokenPreview: accessToken.substring(0, 50) + '...',
      tokenLength: accessToken.length,
      claims: {
        issuer: tokenClaims.iss,
        audience: tokenClaims.aud,
        subject: tokenClaims.sub,
        expiresAt: tokenClaims.exp ? new Date((tokenClaims.exp as number) * 1000).toISOString() : null,
        scope: tokenClaims.scope,
      },
      note: 'FastAPI server must accept issuer: ' + (tokenClaims.iss as string || 'unknown')
    });
  } catch (error) {
    console.error('=== ERROR RETRIEVING TOKEN ===');
    console.error('Error:', error);
    console.error('================================');
    
    return NextResponse.json(
      { 
        error: 'Failed to retrieve access token',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

