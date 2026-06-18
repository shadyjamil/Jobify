namespace Jobify.Application.Features.Network.DTOs;

public class ConnectionDto
{
    public int Id { get; set; }
    public int ConnectedToId { get; set; }
    public string ConnectedToType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime ConnectedAt { get; set; }
}