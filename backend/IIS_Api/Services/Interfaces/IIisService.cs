namespace IIS_Api.Services.Interfaces
{
    public interface IIisService
    {
        string ToggleSite(string url);
        List<SiteDto> GetAllSites();
    }
}
