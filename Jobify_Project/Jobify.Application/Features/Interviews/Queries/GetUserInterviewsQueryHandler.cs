using MediatR;
using Jobify.Domain.Entities;
using Jobify.Application.Common.Interfaces;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify.Application.Features.Interviews.Queries;

public class GetUserInterviewsQueryHandler : IRequestHandler<GetUserInterviewsQuery, List<InterviewDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetUserInterviewsQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<List<InterviewDto>> Handle(GetUserInterviewsQuery request, CancellationToken cancellationToken)
    {
        // 1- نجيب الـ JobSeekerId من UserId
        var jobSeeker = (await _unitOfWork.JobSeekers.FindAsync(js => js.UserId == request.UserId)).FirstOrDefault();

        if (jobSeeker == null)
            return new List<InterviewDto>();

        // 2- نجيب المقابلات بتاعته
        var interviews = await _unitOfWork.Interviews.FindAsync(i => i.JobSeekerId == jobSeeker.Id);
        var interviewsList = interviews.ToList();

        // 3- نحول لـ DTOs (منغير أسئلة عشان الأداء)
        return interviewsList.Select(i => new InterviewDto
        {
            Id = i.Id,
            Title = i.Title,
            JobSeekerId = i.JobSeekerId,
            Status = i.Status.ToString(),
            ScheduledAt = i.ScheduledAt,
            Questions = new List<QuestionDto>() // فاضي عشان منجبش الأسئلة كلها
        }).ToList();
    }
}