namespace Jobify.Application.Features.CVs.DTOs;

public class UpdateCVDto
{
    public int CVId { get; set; }
    public string Title { get; set; } = string.Empty;
    public List<string> Skills { get; set; } = new();
    public List<UpdateExperienceDto> Experiences { get; set; } = new();
    public List<UpdateCertificateDto> Certificates { get; set; } = new();
}

public class UpdateExperienceDto
{
    public int? Id { get; set; } // لو موجود نعدل، لو جديد نضيف
    public string JobTitle { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Description { get; set; }
}

public class UpdateCertificateDto
{
    public int? Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateTime IssueDate { get; set; }
    public string? CredentialUrl { get; set; }
}