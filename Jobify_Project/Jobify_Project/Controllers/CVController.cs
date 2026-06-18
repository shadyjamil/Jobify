using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Jobify.Application.Features.CVs.Commands;
using Jobify.Application.Features.CVs.Queries;
using Jobify.Application.Features.CVs.DTOs;

namespace Jobify_Project.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize] // محتاج تسجيل دخول
public class CVController : ControllerBase
{
    private readonly IMediator _mediator;

    public CVController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<ActionResult<int>> CreateCV(CreateCVCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpPut]
    public async Task<ActionResult<bool>> UpdateCV(UpdateCVCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<bool>> DeleteCV(int id, [FromQuery] int jobSeekerId)
    {
        var command = new DeleteCVCommand { CVId = id, JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CVDto>> GetCVById(int id, [FromQuery] int jobSeekerId)
    {
        var query = new GetCVByIdQuery { CVId = id, JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(query);

        if (result == null)
            return NotFound();

        return Ok(result);
    }

    [HttpGet("by-jobseeker/{jobSeekerId}")]
    public async Task<ActionResult<List<CVDto>>> GetCVsByJobSeekerId(int jobSeekerId)
    {
        var query = new GetCVsByJobSeekerIdQuery { JobSeekerId = jobSeekerId };
        var result = await _mediator.Send(query);
        return Ok(result);
    }

    [HttpGet("by-user/{userId}")]
    public async Task<ActionResult<List<CVDto>>> GetUserCVs(int userId)
    {
        var query = new GetUserCVsQuery { UserId = userId };
        var result = await _mediator.Send(query);
        return Ok(result);
    }
}