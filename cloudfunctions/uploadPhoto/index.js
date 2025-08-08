const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { photoData, timestamp, settings } = event;
  
  try {
    // 获取用户信息
    const { OPENID } = cloud.getWXContext();
    
    // 保存照片信息到数据库
    const result = await db.collection('photos').add({
      data: {
        photoData: photoData,
        timestamp: timestamp,
        settings: settings,
        userId: OPENID,
        uploadTime: new Date(),
        status: 'active'
      }
    });
    
    return {
      success: true,
      data: {
        _id: result._id,
        message: '照片上传成功'
      }
    };
  } catch (error) {
    console.error('照片上传失败:', error);
    return {
      success: false,
      error: error.message
    };
  }
};