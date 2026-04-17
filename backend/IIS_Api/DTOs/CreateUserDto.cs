namespace IIS_Api.DTOs
{
    public class CreateUserDto
    {
        public string UserCode { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Role { get; set; } = "Customer";
        public string Password { get; set; } = string.Empty;
    }
}
