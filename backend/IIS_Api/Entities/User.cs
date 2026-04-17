using System;

namespace IIS_Api.Entities
{
    public class User
    {
        public int UserId { get; set; }
        public string? UserCode { get; set; }
        public string? UserName { get; set; }
        public string PasswordHash { get; set; }
        public string Role { get; set; }
        public DateTime CreatedAt { get; set; }

        // Thêm 2 thuộc tính để quản lý refresh token
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiry { get; set; }
    }
}
