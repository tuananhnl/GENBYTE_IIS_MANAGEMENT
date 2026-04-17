using IIS_Api.Data;
using IIS_Api.DTOs;
using IIS_Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IIS_Api.Controllers;

[ApiController]
[Route("api/users")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _context;

    public UserController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public IActionResult GetAllUsers()
    {
        var users = _context.Users
            .Select(u => new {
                u.UserId,
                u.UserCode,
                u.UserName,
                u.Role,
                u.CreatedAt
            })
            .ToList();

        return Ok(new { success = true, data = users });
    }


    [HttpPost("create")]
    [Authorize(Roles = "Admin")]
    public IActionResult Create([FromBody] CreateUserDto dto)
    {
        if (_context.Users.Any(u => u.UserCode == dto.UserCode))
            return BadRequest(new { success = false, message = "UserCode already exists" });

        var user = new User
        {
            UserCode = dto.UserCode,
            UserName = dto.UserName,
            Role = dto.Role,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        _context.SaveChanges();

        return Ok(new { success = true, message = "User created", data = user });
    }

    [HttpPut("update")]
    [Authorize(Roles = "Admin")]
    public IActionResult Update([FromBody] UpdateUserDto dto)
    {
        var user = _context.Users.FirstOrDefault(u => u.UserId == dto.UserId);
        if (user == null)
            return NotFound(new { success = false, message = "User not found" });

        user.UserName = dto.UserName;
        user.Role = dto.Role;
        _context.SaveChanges();

        return Ok(new { success = true, message = "User updated" });
    }

    [HttpDelete("delete/{id}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(int id)
    {
        var user = _context.Users.FirstOrDefault(u => u.UserId == id);
        if (user == null)
            return NotFound(new { success = false, message = "User not found" });

        _context.Users.Remove(user);
        _context.SaveChanges();

        return Ok(new { success = true, message = "User deleted" });
    }

    [HttpPost("reset-password")]
    [Authorize(Roles = "Admin")]
    public IActionResult ResetPassword([FromBody] ResetPasswordDto dto)
    {
        var user = _context.Users.FirstOrDefault(u => u.UserId == dto.UserId);
        if (user == null)
            return NotFound(new { success = false, message = "User not found" });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        _context.SaveChanges();

        return Ok(new { success = true, message = "Password reset successfully" });
    }

    [HttpGet("{userId}/links")]
    [Authorize(Roles = "Admin")]
    public IActionResult GetLinksByUser(int userId)
    {
        var links = _context.Links
            .Where(l => l.UserId == userId)
            .Select(l => new {
                l.LinkId,
                l.Url            })
            .ToList();

        return Ok(new { success = true, data = links });
    }

}
