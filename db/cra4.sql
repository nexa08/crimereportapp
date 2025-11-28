/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.8.2-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: cra
-- ------------------------------------------------------
-- Server version	11.8.2-MariaDB-1 from Debian

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `complain`
--

DROP TABLE IF EXISTS `complain`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `complain` (
  `id` int(255) NOT NULL AUTO_INCREMENT,
  `user_id` int(255) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `agility` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_user_id` (`user_id`),
  CONSTRAINT `fk_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complain`
--

LOCK TABLES `complain` WRITE;
/*!40000 ALTER TABLE `complain` DISABLE KEYS */;
set autocommit=0;
INSERT INTO `complain` VALUES
(2,3,'System Failure','Screen blackout often when i visit the app','normad');
/*!40000 ALTER TABLE `complain` ENABLE KEYS */;
UNLOCK TABLES;
commit;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `related_id` int(11) DEFAULT NULL,
  `related_type` enum('report','complaint','user') DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
set autocommit=0;
INSERT INTO `notifications` VALUES
(1,9,'Report Status Updated','Your report #15 status has been changed to \"Denied\".',NULL,NULL,1,'2025-07-10 19:22:41'),
(5,3,'Report Status Updated','Your report #24 status has been changed to \"Denied\".',NULL,NULL,1,'2025-07-11 14:18:53'),
(6,3,'Report Status Updated','Your report #24 status has been changed to \"Resolved\".',NULL,NULL,0,'2025-07-11 14:22:31'),
(7,3,'Report Status Updated','Your report #24 status has been changed to \"Denied\".',NULL,NULL,0,'2025-07-11 14:22:57'),
(8,3,'Report Status Updated','Your report #24 status has been changed to \"Resolved\".',NULL,NULL,0,'2025-07-11 14:23:02'),
(9,9,'New User Registered','User \"zero\" with email \"zero@gmail.com\" has just signed up.',13,'user',1,'2025-07-11 16:36:38'),
(10,9,'New User Registered','User \"mtu\" with email \"mtu@yahoo.com\" has just signed up.',14,'user',1,'2025-07-11 17:18:29'),
(11,9,'New User Registered','User \"mtu\" with email \"mtu@gmail.com\" has just signed up.',15,'user',1,'2025-07-11 17:21:42'),
(12,9,'New Crime Report Submitted','Case #36 has been reported.',36,'report',1,'2025-07-11 18:26:21'),
(13,3,'Report Status Updated','Your report #30 status has been changed to \"Denied\".',NULL,NULL,0,'2025-07-13 22:21:12'),
(14,3,'Report Denied','Your report #36 has been denied. Please visit your local police station for more info.',NULL,NULL,0,'2025-07-15 17:31:02');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;
commit;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `report_id` int(11) NOT NULL AUTO_INCREMENT,
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `location` varchar(100) NOT NULL,
  `filepath` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`report_id`),
  KEY `id` (`id`),
  CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
set autocommit=0;
INSERT INTO `reports` VALUES
(15,9,'assault','this morning , our neighborhood was attacked by unknown gang and severely injured by gun ','Old Town','/uploads/1749041447428-148580846.mp4','Denied','2025-05-24 10:42:26'),
(24,3,'narcotics & assault','This guy is the master plan','Industrial Area','/uploads/1749038075547-87321193.png','Resolved','2025-05-29 22:40:50'),
(25,10,'Theft','Nikikua mtaani natembea nikporwa simu na vibaka','West District',NULL,'Resolved','2025-05-30 17:01:11'),
(29,11,'Wizi','Smartphone Tecno spark 8C ','Industrial Area','/uploads/1749664740683-726919417.jpg','Denied','2025-06-11 17:59:00'),
(30,3,'stolen electronics','this morning i found out my shop was broke and third quarter of shop equipment were stolen','Downtown','/uploads/1752061341355-392277572.pdf','Denied','2025-07-07 18:17:03'),
(35,3,'wizi','nilikabwa nikaibiwa simu','Downtown','/uploads/1752165620936-6855186.pdf','Resolved','2025-07-10 16:40:27'),
(36,3,'ujambazi mwingi','ni unyama sana yaani','Sombetini',NULL,'Denied','2025-07-11 18:26:21');
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;
commit;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int(255) NOT NULL AUTO_INCREMENT,
  `username` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `reset_expires` varchar(255) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `agility` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
set autocommit=0;
INSERT INTO `users` VALUES
(1,'paul','pm@yahoo.frontend','I_CANT_BELEIVE_YOU_THIS',NULL,NULL,'normad',NULL),
(2,'Tambareni Mntivaque Fukayoko','Fukayoko@yahoo.frontend','HEY_PASSWORD_IS_A_SECRET_DAMN!',NULL,NULL,'normad',NULL),
(3,'paul m paul','paulmako49@gmail.com','$2b$10$Lt16brWs1RPVwVKELVLzpuobZtUVvW3sXt2QPFSMYiaydD0wGyt7q','2025-05-26 18:52:51','90258221','normad',NULL),
(7,'paul','paul@gmail.com','$2b$10$m5PQdpVUzt2RQIz8XxPPUepSay6GSLCAK2CTJVFTJ6nejt69Sdx5K','2025-07-11 09:16:48','89452881','normad',NULL),
(8,'Watson Boniface','watsonhuruma14@gmail.com','$2b$10$V.w228YXCYtlca9PKHsapO5vk5YJA/yAq0DXst0yToRUMDsLY8C4G','2025-05-17 16:47:44','58509850','normad',NULL),
(9,'jonga BOe','jongaboe@gmail.com','$2b$10$3r2/klvinSJtsPnqRiD9x.a5ImOtieJ0auFkI.7ir4uVi9uVkMr1G',NULL,NULL,'super',NULL),
(10,'Ernest Ngwenuke','ernestngwenuke@gmail.com','$2b$10$c63XS3PLH1CYzLhx5gBVO.hE9OPuuCY.qSyJF18zuh.21IUBym57K',NULL,NULL,'normad',NULL),
(11,'JKowa','kowajames0@gmail.com','$2b$10$ffQhFg0G0s2Bi90DTl8V7uUQvB5TanB3WG68PlYkHCynAZDPM8dZO','2025-06-11 18:35:53','23408778','normad',NULL),
(12,'Ernest Ngwenuke ','conquertz8@gmail.com','$2b$10$KFDfyFgFWbvCeh1lsJj9.ur8riV/wd0CtEnXfDQF1WXJ9Hkp2DgNi','2025-06-11 18:40:21','97591824','normad',NULL),
(13,'zero','zero@gmail.com','$2b$10$fLXFNuBXpLCNclxBKpk1P.hkVk6ZGxquWJyHSv5q4WfivpP4aXyAS',NULL,NULL,'normad',NULL),
(14,'mtu','mtu@yahoo.com','$2b$10$2kvI4mYRdn6Dc1dBV.zd1uhgR.dadpX2ut3/VwnxUBchMwHJS2sDG',NULL,NULL,NULL,NULL),
(15,'mtu','mtu@gmail.com','$2b$10$MNSCmq8qTBByRRrVnbOvE.M3KgU6J7pvsezWAEBp9xVqKTY3D6MBe',NULL,NULL,'normad',NULL),
(16,'Ngarenaro','kowajames2001@gmail.com','$2b$10$14ehmZmUVrvi0yrhMY9.xukE8b.TjrnR5CQdWEaObtb/3fE.2M8Lu',NULL,NULL,'staff','Ngarenaro');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
commit;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2025-07-22 18:36:01
