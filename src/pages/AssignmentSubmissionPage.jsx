import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCheck2,
  FileUp,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { readFileAsDataUrl } from '../services/storageDb';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatDateTime } from '../utils/formatters';

export function AssignmentSubmissionPage() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { assignments, submissions, submitAssignment, gradeSubmission } = useData();
  const toast = useToast();

  const isStudent = currentUser.role === 'student';

  // If no assignmentId param, show Submissions Overview list (or student's submissions)
  const selectedAssignment = assignmentId
    ? assignments.find((a) => a.id === assignmentId)
    : null;

  const existingMySubmission = selectedAssignment
    ? submissions.find(
        (s) => s.assignmentId === selectedAssignment.id && s.studentId === currentUser.id
      )
    : null;

  const [notes, setNotes] = useState('');
  const [fileData, setFileData] = useState(null);

  const [gradingSub, setGradingSub] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marks: '', feedback: '' });

  useEffect(() => {
    if (existingMySubmission) {
      setNotes(existingMySubmission.notes || '');
      if (existingMySubmission.fileUrl) {
        setFileData({
          dataUrl: existingMySubmission.fileUrl,
          fileName: existingMySubmission.fileName || 'submitted-file',
        });
      }
    } else {
      setNotes('');
      setFileData(null);
    }
  }, [existingMySubmission]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readFileAsDataUrl(file);
      setFileData(parsed);
      toast.info(`Attached "${parsed.fileName}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!notes.trim() && !fileData) {
      toast.error('Please write your response or attach a file before submitting.');
      return;
    }
    submitAssignment({
      assignmentId: selectedAssignment.id,
      assignmentTitle: selectedAssignment.title,
      classId: selectedAssignment.classId,
      subjectName: selectedAssignment.subjectName,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      notes: notes.trim(),
      fileUrl: fileData?.dataUrl || '',
      fileName: fileData?.fileName || '',
      maxMarks: selectedAssignment.maxMarks,
      status: existingMySubmission?.status === 'graded' ? 'submitted' : 'submitted',
    });
    toast.success('Your assignment has been submitted!');
  };

  const openGradeModal = (sub) => {
    setGradingSub(sub);
    setGradeForm({
      marks: sub.marks !== undefined ? String(sub.marks) : '',
      feedback: sub.feedback || '',
    });
  };

  const handleSaveGrade = (e) => {
    e.preventDefault();
    const max = gradingSub.maxMarks || selectedAssignment?.maxMarks || 100;
    const numericMarks = Number(gradeForm.marks);
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > max) {
      toast.error(`Marks must be between 0 and ${max}.`);
      return;
    }
    gradeSubmission(gradingSub.id, {
      marks: numericMarks,
      maxMarks: max,
      feedback: gradeForm.feedback.trim(),
      gradedBy: currentUser.name,
    });
    toast.success(`Graded submission for ${gradingSub.studentName}.`);
    setGradingSub(null);
  };

  // Overview route (/submissions without :assignmentId)
  if (!assignmentId) {
    const list = isStudent
      ? submissions.filter((s) => s.studentId === currentUser.id)
      : submissions;

    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              {isStudent ? 'My Submissions & Grades' : 'Student Submissions & Gradebook'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isStudent
                ? 'Review your submitted work, marks, and educator feedback'
                : 'Inspect uploaded work and assign marks and feedback'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/assignments')}
            className="btn-secondary"
          >
            Go to Assignments
          </button>
        </div>

        {list.length > 0 ? (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Assignment</th>
                    {!isStudent && <th className="px-5 py-3.5">Student</th>}
                    <th className="px-5 py-3.5">Submitted On</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Score</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy-900">{sub.assignmentTitle}</p>
                        <p className="text-xs text-slate-500">{sub.subjectName}</p>
                      </td>
                      {!isStudent && (
                        <td className="px-5 py-4">
                          <p className="font-medium text-navy-900">{sub.studentName}</p>
                          <p className="text-xs text-slate-500">{sub.studentEmail}</p>
                        </td>
                      )}
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {formatDateTime(sub.submittedAt)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={sub.status === 'graded' ? 'success' : 'warning'}>
                          {sub.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs font-bold text-navy-900">
                        {sub.status === 'graded' ? `${sub.marks} / ${sub.maxMarks}` : 'Pending'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {sub.fileUrl && (
                            <a
                              href={sub.fileUrl}
                              download={sub.fileName || 'submission-file'}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {!isStudent ? (
                            <button
                              type="button"
                              onClick={() => openGradeModal(sub)}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              {sub.status === 'graded' ? 'Update Grade' : 'Grade'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate(`/assignments/${sub.assignmentId}`)}
                              className="btn-secondary px-3 py-1.5 text-xs"
                            >
                              Open
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={FileCheck2}
            title="No Submissions Yet"
            description={
              isStudent
                ? 'Open an assignment from the Assignments page to submit your work.'
                : 'Student submissions will appear here once learners upload their assignments.'
            }
            action={
              <button
                type="button"
                onClick={() => navigate('/assignments')}
                className="btn-primary"
              >
                Browse Assignments
              </button>
            }
          />
        )}

        <Modal
          isOpen={Boolean(gradingSub)}
          onClose={() => setGradingSub(null)}
          title={`Grade Submission — ${gradingSub?.studentName || ''}`}
          subtitle={gradingSub?.assignmentTitle}
        >
          {gradingSub && (
            <form onSubmit={handleSaveGrade} className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                <p className="font-semibold text-navy-900">Student Notes:</p>
                <p className="mt-1 whitespace-pre-wrap">{gradingSub.notes || 'No written notes.'}</p>
                {gradingSub.fileUrl && (
                  <a
                    href={gradingSub.fileUrl}
                    download={gradingSub.fileName || 'submission'}
                    className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download {gradingSub.fileName}
                  </a>
                )}
              </div>

              <div>
                <label className="label-text">
                  Marks (Out of {gradingSub.maxMarks || 100}) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={gradingSub.maxMarks || 100}
                  value={gradeForm.marks}
                  onChange={(e) => setGradeForm({ ...gradeForm, marks: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Teacher Feedback</label>
                <textarea
                  rows={3}
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  placeholder="Provide encouraging and specific feedback..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setGradingSub(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Grade &amp; Feedback
                </button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    );
  }

  // Specific Assignment Detail + Submission / Grading View
  if (!selectedAssignment) {
    return (
      <EmptyState
        icon={FileCheck2}
        title="Assignment Not Found"
        description="This assignment may have been removed."
        action={
          <button type="button" onClick={() => navigate('/assignments')} className="btn-primary">
            Back to Assignments
          </button>
        }
      />
    );
  }

  const assignmentSubmissions = submissions.filter(
    (s) => s.assignmentId === selectedAssignment.id
  );

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/assignments')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Assignments
      </button>

      {/* Assignment Brief */}
      <div className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy">{selectedAssignment.className}</Badge>
            <Badge variant="teal">{selectedAssignment.subjectName || 'General'}</Badge>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Due {formatDate(selectedAssignment.dueDate)} • {selectedAssignment.maxMarks} Marks
          </span>
        </div>

        <h1 className="font-display mt-3 text-2xl font-bold text-navy-900">
          {selectedAssignment.title}
        </h1>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
          {selectedAssignment.description}
        </p>

        {selectedAssignment.attachmentUrl && (
          <a
            href={selectedAssignment.attachmentUrl}
            download={selectedAssignment.attachmentName || 'assignment-attachment'}
            className="btn-secondary mt-4 inline-flex text-xs"
          >
            <Download className="h-4 w-4" />
            Download Brief ({selectedAssignment.attachmentName})
          </a>
        )}
      </div>

      {/* Student Submission Form OR Teacher Grading Table */}
      {isStudent ? (
        <div className="card-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-900">Your Submission</h2>
            {existingMySubmission && (
              <Badge variant={existingMySubmission.status === 'graded' ? 'success' : 'teal'}>
                {existingMySubmission.status === 'graded'
                  ? `Graded: ${existingMySubmission.marks}/${selectedAssignment.maxMarks}`
                  : 'Submitted'}
              </Badge>
            )}
          </div>

          {existingMySubmission?.status === 'graded' && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Evaluated by {existingMySubmission.gradedBy || 'Teacher'} — Score:{' '}
                {existingMySubmission.marks} / {selectedAssignment.maxMarks}
              </div>
              {existingMySubmission.feedback && (
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                  <strong>Feedback:</strong> {existingMySubmission.feedback}
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="label-text">Submission Notes / Answers</label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write your answers or notes for your teacher..."
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Upload Work File (Optional, max 1.5 MB)</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 hover:border-teal-500 hover:bg-teal-50/30">
                <FileUp className="h-4 w-4 text-teal-600" />
                <span>{fileData?.fileName || 'Click to upload PDF, image, or document'}</span>
                <input type="file" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                <Send className="h-4 w-4" />
                {existingMySubmission ? 'Update Submission' : 'Submit Assignment'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Student Submissions ({assignmentSubmissions.length})
            </h2>
          </div>

          {assignmentSubmissions.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {assignmentSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <p className="font-semibold text-navy-900">{sub.studentName}</p>
                      <Badge variant={sub.status === 'graded' ? 'success' : 'warning'}>
                        {sub.status === 'graded'
                          ? `${sub.marks}/${selectedAssignment.maxMarks}`
                          : 'Pending Review'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      Submitted {formatDateTime(sub.submittedAt)}
                    </p>
                    {sub.notes && <p className="pt-1 text-sm text-slate-700">{sub.notes}</p>}
                    {sub.feedback && (
                      <p className="text-xs text-teal-700">Feedback: {sub.feedback}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {sub.fileUrl && (
                      <a
                        href={sub.fileUrl}
                        download={sub.fileName || 'submission'}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        File
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openGradeModal(sub)}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      {sub.status === 'graded' ? 'Edit Grade' : 'Grade'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6">
              <EmptyState
                icon={FileCheck2}
                title="No Submissions Received Yet"
                description="Once students submit this assignment, their responses and files will appear here."
              />
            </div>
          )}

          <Modal
            isOpen={Boolean(gradingSub)}
            onClose={() => setGradingSub(null)}
            title={`Grade ${gradingSub?.studentName || ''}`}
          >
            {gradingSub && (
              <form onSubmit={handleSaveGrade} className="space-y-4">
                <div>
                  <label className="label-text">
                    Marks (Out of {selectedAssignment.maxMarks}) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={selectedAssignment.maxMarks}
                    value={gradeForm.marks}
                    onChange={(e) => setGradeForm({ ...gradeForm, marks: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Written Feedback</label>
                  <textarea
                    rows={3}
                    value={gradeForm.feedback}
                    onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setGradingSub(null)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Publish Grade
                  </button>
                </div>
              </form>
            )}
          </Modal>
        </div>
      )}
    </div>
  );
}
