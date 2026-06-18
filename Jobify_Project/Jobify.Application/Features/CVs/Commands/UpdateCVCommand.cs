using MediatR;

namespace Jobify.Application.Features.CVs.Commands;

public record UpdateCVCommand : IRequest<bool>
{
    public int CVId { get; set; }
    public int JobSeekerId { get; set; }
    public string Title { get; set; } = string.Empty;

    // مهارات
    public List<string> Skills { get; set; } = new();

    // خبرات
    public List<UpdateExperienceDto> Experiences { get; set; } = new();

    // شهادات
    public List<UpdateCertificateDto> Certificates { get; set; } = new();
}

public record UpdateExperienceDto
{
    public int? Id { get; set; } // لو موجود نعدل، لو جديد نضيف
    public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Description { get; set; }
}

public record UpdateCertificateDto
{
    public int? Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateTime IssueDate { get; set; }
    public string? CredentialUrl { get; set; }
}