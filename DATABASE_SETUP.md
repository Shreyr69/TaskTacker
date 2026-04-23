## Troubleshooting

### Common Issues

1. **"bucket already exists" error**: The storage bucket may already exist. The updated migration now handles this automatically by checking if the bucket exists before creating it.

2. **Permission denied**: Make sure you're running the SQL as a superuser or have the necessary permissions.

3. **Storage policies not working**: Verify that the policies are created correctly and that your RLS is enabled.

4. **Policy already exists errors**: The updated migration checks if policies exist before creating them, so this should not occur.

### Testing
