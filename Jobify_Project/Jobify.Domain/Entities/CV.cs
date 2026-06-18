using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Jobify.Domain.Entities
{
    public class CV : BaseEntity
    {
        public int JobSeekerId { get; set; }
        public JobSeeker JobSeeker { get; set; } = null!;

        public string Title { get; set; } = string.Empty; // مثلاً: "السيرة الذاتية الاحترافية"
        public string? FilePath { get; set; } // لو هنحفظ الـ PDF على السيرفر
        public DateTime? LastUpdated { get; set; }

        // العلاقات
        public ICollection<Skill> Skills { get; set; } = new HashSet<Skill>();
        public ICollection<Experience> Experiences { get; set; } = new HashSet<Experience>();
        public ICollection<Certificate> Certificates { get; set; } = new HashSet<Certificate>();
    }
}
