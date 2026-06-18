namespace Jobify.Application.Features.CVs.DTOs;

public class CVDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public List<SkillDto> Skills { get; set; } = new();
    public List<ExperienceDto> Experiences { get; set; } = new();
    public List<CertificateDto> Certificates { get; set; } = new();
}



