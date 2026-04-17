using IIS_Api.DTOs;
using IIS_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace IIS_Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequestDto dto)
    {
        var result = _authService.Login(dto);
        if (result == null)
            return BadRequest(new { success = false, message = "Invalid credentials" });

        // set refresh token vào cookie
        Response.Cookies.Append("refresh_token", result.Value.refreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Expires = DateTime.UtcNow.AddDays(7)
        });

        return Ok(new
        {
            success = true,
            message = "Login successful",
            data = new
            {
                user = new
                {
                    id = result.Value.user.UserId,
                    userCode = result.Value.user.UserCode,
                    userName = result.Value.user.UserName,
                    role = result.Value.user.Role
                },
                accessToken = result.Value.accessToken
            }
        });
    }

    [HttpPost("refresh")]
    public IActionResult Refresh()
    {
        var refreshToken = Request.Cookies["refresh_token"];
        if (string.IsNullOrEmpty(refreshToken))
            return Unauthorized(new { success = false, message = "No refresh token" });

        var newAccessToken = _authService.Refresh(refreshToken);
        if (newAccessToken == null)
            return Unauthorized(new { success = false, message = "Invalid refresh token" });

        return Ok(new
        {
            success = true,
            message = "Token refreshed",
            data = new { accessToken = newAccessToken }
        });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Delete("refresh_token");
        return Ok(new { success = true, message = "Logged out successfully" });
    }

    [Authorize]
    [HttpPost("change-password")]
    public IActionResult ChangePassword([FromBody] ChangePasswordDto dto)
    {
        // Lấy userId từ token
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim))
            return Unauthorized(new { success = false, message = "Unauthorized" });

        int userId = int.Parse(userIdClaim);

        var result = _authService.ChangePassword(userId, dto.OldPassword, dto.NewPassword);
        if (!result)
            return BadRequest(new { success = false, message = "Old password is incorrect" });

        return Ok(new { success = true, message = "Password changed successfully" });
    }

}
