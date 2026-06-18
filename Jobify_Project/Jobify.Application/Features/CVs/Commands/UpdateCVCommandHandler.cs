using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
//using Microsoft.EntityFrameworkCore;

namespace Jobify.Application.Features.CVs.Commands;

public class UpdateCVCommandHandler : IRequestHandler<UpdateCVCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCVCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(UpdateCVCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب الـ CV القديم
        var cv = await (_unitOfWork.CVs as ICVRepository)?.GetCVWithDetailsAsync(request.CVId); if (cv == null || cv.JobSeekerId != request.JobSeekerId)
            throw new Exception("CV not found or access denied");

        // 2- نحدث العنوان
        cv.Title = request.Title;
        cv.UpdatedAt = DateTime.UtcNow;
        _unitOfWork.CVs.Update(cv);

        // 3- نحدث المهارات
        await UpdateSkillsAsync(cv.Id, request.Skills, cancellationToken);

        // 4- نحدث الخبرات
        await UpdateExperiencesAsync(cv.Id, request.Experiences, cancellationToken);

        // 5- نحدث الشهادات
        await UpdateCertificatesAsync(cv.Id, request.Certificates, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task UpdateSkillsAsync(int cvId, List<string> newSkills, CancellationToken cancellationToken)
    {
        // نجيب المهارات القديمة
        var existingSkills = (await _unitOfWork.Skills.FindAsync(s => s.CVId == cvId)).ToList();

        // نشيل القديمة كلها (أسهل طريقة)
        foreach (var skill in existingSkills)
            _unitOfWork.Skills.Delete(skill);

        // نضيف الجديدة
        foreach (var skillName in newSkills)
        {
            await _unitOfWork.Skills.AddAsync(new Skill
            {
                Name = skillName,
                CVId = cvId,
                CreatedAt = DateTime.UtcNow
            });
        }
    }

    private async Task UpdateExperiencesAsync(int cvId, List<UpdateExperienceDto> newExperiences, CancellationToken cancellationToken)
    {
        var existingExperiences = (await _unitOfWork.Experiences.FindAsync(e => e.CVId == cvId)).ToList();

        foreach (var exp in existingExperiences)
            _unitOfWork.Experiences.Delete(exp);

        foreach (var expDto in newExperiences)
        {
            await _unitOfWork.Experiences.AddAsync(new Experience
            {
                JobTitle = expDto.JobTitle,
                CompanyName = expDto.CompanyName,
                StartDate = expDto.StartDate,
                EndDate = expDto.EndDate,
                Description = expDto.Description,
                CVId = cvId,
                CreatedAt = DateTime.UtcNow
            });
        }
    }

    private async Task UpdateCertificatesAsync(int cvId, List<UpdateCertificateDto> newCertificates, CancellationToken cancellationToken)
    {
        var existingCertificates = (await _unitOfWork.Certificates.FindAsync(c => c.CVId == cvId)).ToList();

        foreach (var cert in existingCertificates)
            _unitOfWork.Certificates.Delete(cert);

        foreach (var certDto in newCertificates)
        {
            await _unitOfWork.Certificates.AddAsync(new Certificate
            {
                Name = certDto.Name,
                Issuer = certDto.Issuer,
                IssueDate = certDto.IssueDate,
                CredentialUrl = certDto.CredentialUrl,
                CVId = cvId,
                CreatedAt = DateTime.UtcNow
            });
        }
    }
}