exports.cookieOptions = ()=>({
    httpOnly : true,
    secure : false,
    sameSite : "Strict",
    maxAge : 7 * 24 * 60 * 60 * 1000,
})