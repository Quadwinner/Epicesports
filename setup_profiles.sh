#!/bin/bash
echo "Setting up database profiles and fixing permission issues..."
curl -X GET http://localhost:3000/api/setup/database
echo ""
echo "Setup complete! The row-level security issues should now be fixed."
echo "You may need to restart your application." 