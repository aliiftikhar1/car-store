SET @drop_card_name = (
  SELECT IF(COUNT(*) > 0, 'ALTER TABLE `User` DROP COLUMN `cardName`', 'SELECT 1')
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'User' AND COLUMN_NAME = 'cardName'
);
PREPARE drop_card_name_stmt FROM @drop_card_name;
EXECUTE drop_card_name_stmt;
DEALLOCATE PREPARE drop_card_name_stmt;

SET @drop_card_number = (
  SELECT IF(COUNT(*) > 0, 'ALTER TABLE `User` DROP COLUMN `cardNumber`', 'SELECT 1')
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'User' AND COLUMN_NAME = 'cardNumber'
);
PREPARE drop_card_number_stmt FROM @drop_card_number;
EXECUTE drop_card_number_stmt;
DEALLOCATE PREPARE drop_card_number_stmt;

SET @drop_card_expiry = (
  SELECT IF(COUNT(*) > 0, 'ALTER TABLE `User` DROP COLUMN `cardExpiry`', 'SELECT 1')
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'User' AND COLUMN_NAME = 'cardExpiry'
);
PREPARE drop_card_expiry_stmt FROM @drop_card_expiry;
EXECUTE drop_card_expiry_stmt;
DEALLOCATE PREPARE drop_card_expiry_stmt;

SET @drop_card_cvc = (
  SELECT IF(COUNT(*) > 0, 'ALTER TABLE `User` DROP COLUMN `cardCvc`', 'SELECT 1')
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'User' AND COLUMN_NAME = 'cardCvc'
);
PREPARE drop_card_cvc_stmt FROM @drop_card_cvc;
EXECUTE drop_card_cvc_stmt;
DEALLOCATE PREPARE drop_card_cvc_stmt;
