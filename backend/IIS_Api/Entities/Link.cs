using IIS_Api.Entities;

public class Link
{
    public int LinkId { get; set; }
    public int UserId { get; set; }
    public string Url { get; set; }

    public User User { get; set; }
}