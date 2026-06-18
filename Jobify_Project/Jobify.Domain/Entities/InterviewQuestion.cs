using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class InterviewQuestion : BaseEntity
    {
        public int InterviewId { get; set; }
        public Interview Interview { get; set; } = null!;

        public string QuestionText { get; set; } = string.Empty;
        public string? UserAnswer { get; set; }
        public string? AIFeedback { get; set; }
        public int? Score { get; set; }
    }
}
