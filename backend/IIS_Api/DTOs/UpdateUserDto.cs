namespace IIS_Api.DTOs
{
    public class UpdateUserDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Role { get; set; } = "Customer";
    }
}
