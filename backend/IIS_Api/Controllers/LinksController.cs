using IIS_Api.Data;
using IIS_Api.DTOs;
using IIS_Api.Entities;
using IIS_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LinksController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IIisService _iisService;

    public LinksController(AppDbContext context, IIisService iisService)
    {
        _context = context;
        _iisService = iisService;
    }

    [HttpGet]
    [HttpGet]
    public IActionResult GetLinks()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        var roleClaim = User.FindFirst(ClaimTypes.Role);

        if (userIdClaim == null || roleClaim == null)
            return Unauthorized("Invalid token claims");

        var userId = int.Parse(userIdClaim.Value);
        var role = roleClaim.Value;

        var sites = _iisService.GetAllSites();

        // Mapping với DB để biết site thuộc user nào
        var dbLinks = _context.Links.ToList();
        var dbUsers = _context.Users.ToList();

        var mappedSites = sites.Select(s =>
        {
            var dbLink = dbLinks.FirstOrDefault(l => l.Url == s.Url);
            var dbUser = dbUsers.FirstOrDefault(u => u.UserId == dbLink?.UserId);

            return new
            {
                LinkId = dbLink?.LinkId ?? 0,
                Url = s.Url,
                UserId = dbLink?.UserId ?? 0,
                IsActive = s.IsActive,
                UserCode = dbUser?.UserCode,
                UserName = dbUser?.UserName,
            };
        })
        .Where(ms => !string.IsNullOrWhiteSpace(ms.Url))
        .GroupBy(ms => ms.Url)
        .Select(g => g.First())
        .ToList();

        if (role == "Customer")
        {
            mappedSites = mappedSites.Where(ms => ms.UserId == userId).ToList();
        }

        return Ok(mappedSites);
    }

    [HttpPost("toggle")]
    public IActionResult ToggleLink([FromBody] string url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return BadRequest("Url is required");

        var status = _iisService.ToggleSite(url);

        return Ok(new { Url = url, Status = status });
    }


    [HttpPost("create")]
    public IActionResult AddLink([FromBody] CreateLinkDto dto)
    {
        if (dto == null || string.IsNullOrWhiteSpace(dto.Url))
            return BadRequest("Invalid link data");

        var link = new Link
        {
            UserId = dto.UserId,
            Url = dto.Url,
        };

        _context.Links.Add(link);
        _context.SaveChanges();

        return Ok(new { link.LinkId, link.Url, link.UserId });
    }


    [HttpDelete("delete/{userId}")]
    public IActionResult DeleteLink(int userId)
    {
        // Lấy role từ token
        var roleClaim = User.FindFirst(ClaimTypes.Role);
        if (roleClaim == null) return Unauthorized();

        var role = roleClaim.Value;
        if (role != "Admin") return Forbid();

        // Lấy tất cả link theo UserId
        var links = _context.Links.Where(l => l.UserId == userId).ToList();
        if (!links.Any()) return NotFound(new { Message = "No links found for this user" });

        _context.Links.RemoveRange(links);
        _context.SaveChanges();

        return Ok(new { Message = "All links deleted successfully", UserId = userId, Count = links.Count });
    }

}
