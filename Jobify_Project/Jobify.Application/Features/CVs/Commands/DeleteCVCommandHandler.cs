using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;

namespace Jobify.Application.Features.CVs.Commands;

public class DeleteCVCommandHandler : IRequestHandler<DeleteCVCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCVCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteCVCommand request, CancellationToken cancellationToken)
    {
        // 1- نجيب الـ CV
        var cv = await _unitOfWork.CVs.GetByIdAsync(request.CVId);
        if (cv == null || cv.JobSeekerId != request.JobSeekerId)
            throw new Exception("CV not found or access denied");

        // 2- نشيل المهارات المرتبطة
        var skills = await _unitOfWork.Skills.FindAsync(s => s.CVId == request.CVId);
        foreach (var skill in skills)
            _unitOfWork.Skills.Delete(skill);

        // 3- نشيل الخبرات المرتبطة
        var experiences = await _unitOfWork.Experiences.FindAsync(e => e.CVId == request.CVId);
        foreach (var exp in experiences)
            _unitOfWork.Experiences.Delete(exp);

        // 4- نشيل الشهادات المرتبطة
        var certificates = await _unitOfWork.Certificates.FindAsync(c => c.CVId == request.CVId);
        foreach (var cert in certificates)
            _unitOfWork.Certificates.Delete(cert);

        // 5- نشيل الـ CV نفسه
        _unitOfWork.CVs.Delete(cv);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}