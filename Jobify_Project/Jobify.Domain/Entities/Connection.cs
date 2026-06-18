using Jobify.Domain.Enums;

namespace Jobify.Domain.Entities;

public class Connection : BaseEntity
{
    public int JobSeekerId { get; set; }
    public JobSeeker JobSeeker { get; set; } = null!;
    public int ConnectedToId { get; set; }
    public string ConnectedToType { get; set; } = string.Empty;
    public ConnectionStatus Status { get; set; }
}