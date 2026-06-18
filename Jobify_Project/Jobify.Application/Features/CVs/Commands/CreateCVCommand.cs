using MediatR;
using Jobify.Domain.Entities;

namespace Jobify.Application.Features.CVs.Commands;

public record CreateCVCommand : IRequest<int>
{
    public int JobSeekerId { get; set; }
    public string Title { get; set; } = string.Empty;

    // مهارات
    public List<string> Skills { get; set; } = new();

    // خبرات
    public List<ExperienceDto> Experiences { get; set; } = new();

    // شهادات
    public List<CertificateDto> Certificates { get; set; } = new();
}

public record ExperienceDto
{
    public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Description { get; set; }
}

public record CertificateDto
{
    public string Name { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateTime IssueDate { get; set; }
    public string? CredentialUrl { get; set; }
}