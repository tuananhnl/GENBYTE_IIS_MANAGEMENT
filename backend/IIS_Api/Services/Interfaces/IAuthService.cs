using IIS_Api.DTOs;
using IIS_Api.Entities;

namespace IIS_Api.Services.Interfaces
{
    public interface IAuthService
    {
        (string accessToken, string refreshToken, User user)? Login(LoginRequestDto dto);
        string? Refresh(string refreshToken);
        bool ChangePassword(int userId, string oldPassword, string newPassword);
    }

}
