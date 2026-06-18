namespace Jobify.Application.Features.Network.DTOs;

public class ConnectionRequestDto
{
    public int Id { get; set; }
    public int JobSeekerId { get; set; }
    public int ConnectedToId { get; set; }
    public string ConnectedToType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}