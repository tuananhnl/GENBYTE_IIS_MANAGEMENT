using IIS_Api.Data;
using IIS_Api.DTOs;
using IIS_Api.Entities;
using IIS_Api.Services.Interfaces;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace IIS_Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext context, IConfiguration config)
    {
        _context = context;
        _config = config;
    }

    public (string accessToken, string refreshToken, User user)? Login(LoginRequestDto dto)
    {
        var user = _context.Users
            .FirstOrDefault(x => x.UserCode.ToLower() == dto.UserCode.ToLower());

        if (user == null)
            return null;
        // Giải mã AES trước khi verify
        var decryptedPassword = DecryptAES(dto.Password, _config["SecretKey"]);

        if (!BCrypt.Net.BCrypt.Verify(decryptedPassword, user.PasswordHash))
            return null;

        // Claims cho JWT
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new Claim(ClaimTypes.Name, user.UserCode),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        // Access token (ngắn hạn)
        var accessToken = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: creds
        );
        var accessTokenString = new JwtSecurityTokenHandler().WriteToken(accessToken);

        // Refresh token (chuỗi random, dài hạn)
        var refreshToken = Guid.NewGuid().ToString();

        // Lưu refresh token vào DB gắn với user
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddMinutes(30);
        _context.SaveChanges();

        return (accessTokenString, refreshToken, user);
    }

    public string? Refresh(string refreshToken)
    {
        var user = _context.Users.FirstOrDefault(u =>
            u.RefreshToken == refreshToken &&
            u.RefreshTokenExpiry > DateTime.UtcNow);

        if (user == null) return null;

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new Claim(ClaimTypes.Name, user.UserCode),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var newAccessToken = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(newAccessToken);
    }

    public bool ChangePassword(int userId, string oldPassword, string newPassword)
    {
        var user = _context.Users.FirstOrDefault(u => u.UserId == userId);
        if (user == null) return false;

        // Kiểm tra mật khẩu cũ
        if (!BCrypt.Net.BCrypt.Verify(oldPassword, user.PasswordHash))
            return false;

        // Hash mật khẩu mới
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);

        // Xóa refresh token cũ để buộc đăng nhập lại
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;

        _context.SaveChanges();
        return true;
    }

    public static string DecryptAES(string cipherText, string secretKey)
    {
        var keyBytes = Encoding.UTF8.GetBytes(secretKey.Substring(0, 32)); // 256-bit key
        var ivBytes = Encoding.UTF8.GetBytes(secretKey.Substring(0, 16));  // 16-byte IV

        using var aes = Aes.Create();
        aes.Key = keyBytes;
        aes.IV = ivBytes;
        aes.Mode = CipherMode.CBC;
        aes.Padding = PaddingMode.PKCS7;

        var cipherBytes = Convert.FromBase64String(cipherText);
        using var decryptor = aes.CreateDecryptor();
        var plainBytes = decryptor.TransformFinalBlock(cipherBytes, 0, cipherBytes.Length);
        return Encoding.UTF8.GetString(plainBytes);
    }
}
