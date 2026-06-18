using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Jobify.Application.Features.Analyzer.Commands;
using Jobify.Application.Features.Analyzer.DTOs;

namespace Jobify_Project.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class AnalyzerController : ControllerBase
{
    private readonly IMediator _mediator;

    public AnalyzerController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("analyze-cv")]
    public async Task<ActionResult<CVAnalysisResultDto>> AnalyzeCV(AnalyzeCVCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }
}