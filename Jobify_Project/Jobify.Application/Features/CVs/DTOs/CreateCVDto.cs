namespace Jobify.Application.Features.CVs.DTOs;

public class CreateCVDto
{
    public string Title { get; set; } = string.Empty;
    public List<string> Skills { get; set; } = new();
    public List<CreateExperienceDto> Experiences { get; set; } = new();
    public List<CreateCertificateDto> Certificates { get; set; } = new();
}

public class CreateExperienceDto
{
    public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Description { get; set; }
}

public class CreateCertificateDto
{
    public string Name { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateTime IssueDate { get; set; }
    public string? CredentialUrl { get; set; }
}