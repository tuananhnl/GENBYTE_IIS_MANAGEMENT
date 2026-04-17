using IIS_Api.Services.Interfaces;
using Microsoft.Web.Administration;

public class IisService : IIisService
{
    public string ToggleSite(string url)
    {
        using var serverManager = new ServerManager();
        var site = serverManager.Sites
            .FirstOrDefault(s => s.Bindings.Any(b => b.ToString().Contains(url)));

        if (site == null) return "NotFound";

        if (site.State == ObjectState.Started)
        {
            site.Stop();
            return "Stopped";
        }
        else
        {
            site.Start();
            return "Started";
        }
    }

    public List<SiteDto> GetAllSites()
    {
        var sites = new List<SiteDto>();
        using var serverManager = new ServerManager();

        foreach (var site in serverManager.Sites)
        {
            foreach (var binding in site.Bindings)
            {
                sites.Add(new SiteDto
                {
                    Url = binding.Host,
                    IsActive = site.State == ObjectState.Started
                });
            }
        }

        return sites;
    }
}
