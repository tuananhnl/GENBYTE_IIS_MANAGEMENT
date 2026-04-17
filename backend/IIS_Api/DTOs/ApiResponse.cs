namespace IIS_Api.DTOs
{
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }

        public ApiResponse(bool success, string message, T? data = default)
        {
            Success = success;
            Message = message;
            Data = data;
        }

        // Helper methods để tạo response nhanh
        public static ApiResponse<T> Ok(string message, T? data = default)
            => new ApiResponse<T>(true, message, data);

        public static ApiResponse<T> Fail(string message, T? data = default)
            => new ApiResponse<T>(false, message, data);
    }
}
