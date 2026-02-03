export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        // Decode token without verification (PROTOTYPE ONLY)
        // Note: In a production environment, you MUST use firebase-admin to verify the token signature.
        // Since we don't have service account credentials here, we are just decoding the payload.
        const parts = token.split('.');
        if (parts.length !== 3) {
            throw new Error('Invalid token format');
        }

        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());

        // Firebase tokens store the uid in the 'sub' field
        req.user = {
            uid: payload.sub,
            email: payload.email,
            ...payload
        };

        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(403).json({ message: 'Invalid token' });
    }
};
