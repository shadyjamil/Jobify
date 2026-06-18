using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Jobify.Application.Features.Interviews.Commands;
using Jobify.Application.Features.Interviews.Queries;
using Jobify.Application.Features.Interviews.DTOs;

namespace Jobify_Project.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class InterviewController : ControllerBase
{
    private readonly IMediator _mediator;

    public InterviewController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("start")]
    public async Task<ActionResult<InterviewDto>> StartInterview(StartInterviewCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPost("submit-answer")]
    public async Task<ActionResult<QuestionResultDto>> SubmitAnswer(SubmitAnswerCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPost("end")]
    public async Task<ActionResult<InterviewSummaryDto>> EndInterview(EndInterviewCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<InterviewDto>> GetInterviewById(int id, [FromQuery] int jobSeekerId)
    {
        var query = new GetInterviewByIdQuery { InterviewId = id, JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(query);

        if (result == null)
            return NotFound();

        return Ok(result);
    }

    [HttpGet("by-user/{userId}")]
    public async Task<ActionResult<List<InterviewDto>>> GetUserInterviews(int userId)
    {
        var query = new GetUserInterviewsQuery { UserId = userId };
        var result = await _mediator.Send(query);
        return Ok(result);
    }
}