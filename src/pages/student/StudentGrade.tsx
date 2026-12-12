import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Grade as GradeIcon } from "@mui/icons-material";
import {
  getClassAssignments,
  getMySubmissions,
} from "../../services/assignment.service";
import type { Assignment, AssignmentSubmission } from "../../types/assignment";

const formatDate = (value: string | null | undefined) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString();
};

export default function StudentGrades() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadGrades = async () => {
      try {
        const [classAssignments, mySubmissions] = await Promise.all([
          getClassAssignments(),
          getMySubmissions(),
        ]);
        if (mounted) {
          setAssignments(classAssignments);
          setSubmissions(mySubmissions);
        }
      } catch (err: any) {
        if (mounted) setError(err?.message || "Failed to load grades");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadGrades();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;

  const submittedCount = submissions.length;
  const pendingCount = assignments.filter(
    (assignment) => assignment.submission_id === null,
  ).length;

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        My Grades
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Track your submitted assignments and academic activity
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Submitted Assignments
              </Typography>
              <Typography variant="h2" fontWeight={600} color="primary">
                {submittedCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Pending Assignments
              </Typography>
              <Typography variant="h2" fontWeight={600} color="warning.main">
                {pendingCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Enrolled Subjects
              </Typography>
              <Typography variant="h2" fontWeight={600} color="info.main">
                {new Set(assignments.map((item) => item.class_name).filter(Boolean)).size}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 2, mb: 4 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Assignment Status by Subject
        </Typography>
        {assignments.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            No grade or assignment data available yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                  <TableCell>Subject</TableCell>
                  <TableCell align="center">Assignments</TableCell>
                  <TableCell align="center">Submitted</TableCell>
                  <TableCell align="center">Pending</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from(new Set(assignments.map((item) => item.class_name).filter(Boolean))).map((subject) => {
                  const subjectAssignments = assignments.filter((item) => item.class_name === subject);
                  const submitted = subjectAssignments.filter((item) => item.submission_id !== null).length;
                  return (
                    <TableRow key={subject}>
                      <TableCell>
                        <Typography fontWeight={500}>{subject}</Typography>
                      </TableCell>
                      <TableCell align="center">{subjectAssignments.length}</TableCell>
                      <TableCell align="center">{submitted}</TableCell>
                      <TableCell align="center">{subjectAssignments.length - submitted}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 2 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Recent Submissions
        </Typography>
        {submissions.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            You have not submitted any assignments yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                  <TableCell>Assignment</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submissions.slice(0, 10).map((submission) => (
                  <TableRow key={submission.id ?? `${submission.assignment_id}-${submission.submitted_at}`}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <GradeIcon sx={{ color: "#ff9800" }} />
                        <Typography fontWeight={500}>
                          {submission.assignment_title || `Assignment ${submission.assignment_id}`}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{submission.class_name || "—"}</TableCell>
                    <TableCell>{formatDate(submission.submitted_at)}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={submission.status || "submitted"}
                        color="success"
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
