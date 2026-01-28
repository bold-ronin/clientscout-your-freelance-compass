-- Add DELETE policy for agent_runs table
CREATE POLICY "Users can delete their own agent runs"
ON public.agent_runs
FOR DELETE
USING (auth.uid() = user_id);