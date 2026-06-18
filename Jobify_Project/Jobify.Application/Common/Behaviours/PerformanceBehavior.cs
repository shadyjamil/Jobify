using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Jobify.Application.Common.Behaviours
{
    public class PerformanceBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
    {
        private readonly ILogger<PerformanceBehavior<TRequest, TResponse>> _logger;

        public PerformanceBehavior(ILogger<PerformanceBehavior<TRequest, TResponse>> logger)
        {
            _logger = logger;
        }

        public async Task<TResponse> Handle(
            TRequest request,
            RequestHandlerDelegate<TResponse> next,
            CancellationToken cancellationToken)
        {
            var requestName = typeof(TRequest).Name;
            var timer = Stopwatch.StartNew();

            var response = await next();

            timer.Stop();

            var elapsedMilliseconds = timer.ElapsedMilliseconds;

            if (elapsedMilliseconds > 500) // لو الوقت أطول من 500 ميللي ثانية
            {
                _logger.LogWarning(
                    "Jobify Long Running Request: {RequestName} took {ElapsedMilliseconds} ms",
                    requestName,
                    elapsedMilliseconds);
            }
            else
            {
                _logger.LogInformation(
                    "Jobify Request: {RequestName} took {ElapsedMilliseconds} ms",
                    requestName,
                    elapsedMilliseconds);
            }

            return response;
        }
    }
}
