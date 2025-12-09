
const payload = {
    "iss": "https://accounts.google.com",
    "azp": "654022633429-fv4rgcs654a0f9r0464tl6o8jvjk3dco.apps.googleusercontent.com",
    "aud": "654022633429-fv4rgcs654a0f9r0464tl6o8jvjk3dco.apps.googleusercontent.com",
    "sub": "110284954453938908655",
    "hd": "navgurukul.org",
    "email": "jghodke@navgurukul.org",
    "email_verified": true,
    "nbf": Math.floor(Date.now() / 1000) - 1000,
    "name": "Jayshree Ghodke",
    "picture": "https://lh3.googleusercontent.com/a/ACg8ocJ080eebRKFPF3-jXifIx1sLJLN35j_klbTBNdPSao7iKsWnhI=s96-c",
    "given_name": "Jayshree",
    "family_name": "Ghodke",
    "iat": Math.floor(Date.now() / 1000),
    "exp": Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 365), // +1 year
    "jti": "1ae6228e1930868b5c750bb5f197abcdae4bf995"
};

const toBase64Url = (str) => {
    return Buffer.from(str).toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
};

const header = { "alg": "RS256", "kid": "93a9358ccf99f1bb040bc6221d5493e1ffd8ada1", "typ": "JWT" };

const token = `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.SIGNATURE_IGNORED_BY_CLIENT`;
console.log(token);
