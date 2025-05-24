-- Add banner_image column to tournaments table
ALTER TABLE tournaments 
ADD COLUMN IF NOT EXISTS banner_image TEXT;

-- Create or modify existing tournaments
UPDATE tournaments
SET banner_image = game_image
WHERE banner_image IS NULL AND game_image IS NOT NULL;

-- Confirm the change
SELECT 
  column_name, 
  data_type 
FROM 
  information_schema.columns 
WHERE 
  table_name = 'tournaments'
ORDER BY 
  ordinal_position; 