using Jobify.Domain.Enums;

namespace Jobify.Domain.Entities;

public class Interview : BaseEntity
{
    public int JobSeekerId { get; set; }
    public JobSeeker JobSeeker { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public DateTime ScheduledAt { get; set; }
    public InterviewStatus Status { get; set; }
    public int? Score { get; set; }
    public ICollection<InterviewQuestion> Questions { get; set; } = new HashSet<InterviewQuestion>();
}