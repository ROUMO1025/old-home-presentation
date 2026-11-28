window.SPEAKER_SCRIPT = [
  {
    "slide": 1,
    "title": "Memories of an Old Home",
    "speaker": "A",
    "speaker_name": "Jingjun Jiang",
    "seconds": 20,
    "en": "Hi everyone. We’re Jingjun Jiang, Mengyang Tang, and Pengran Chen. Our project, Memories of an Old Home, is a tabletop maze set in a miniature home. We’ll show how we built the model, what changed during testing, and how the finished prototype responds when someone tilts the controller.",
    "zh": "大家好，我们是 Jingjun Jiang、Mengyang Tang 和 Pengran Chen。我们的项目《Memories of an Old Home》是一座做成微缩旧宅的桌面迷宫。今天我们会讲模型是怎么做出来的、测试中有哪些调整，以及玩家倾斜手柄时，最终的实体原型会怎样响应。"
  },
  {
    "slide": 2,
    "title": "Concept and Team",
    "speaker": "A",
    "speaker_name": "Jingjun Jiang",
    "seconds": 60,
    "en": "We imagined going back into a home we used to know. Small things like the colour of a window or the shape of an old TV can bring that place back very quickly. We wanted the player to spend time moving through those details, so we designed the interior as a maze with a rolling ball. This rendering shows our initial idea. You can see the blue windows, tiled walls, furniture, and the radio we originally imagined as the controller. The housing changed during the build. The idea of guiding a ball by tilting a familiar household object stayed with us. In our original division of work, I focused on concept and interaction, Mengyang on the space and model, and Pengran on electronics and the tilting mechanism.",
    "zh": "我们想象的是重新走进一个曾经熟悉的家。窗户的颜色、旧电视的轮廓，这些很小的细节都可能一下子把那个空间带回来。我们希望玩家花一点时间经过这些细节，所以把室内做成滚球迷宫。这张图是最初的构想，里面已经有蓝窗、瓷砖墙、家具，也有当时设想用作手柄的收音机。实际制作时外壳换了，但用一件熟悉的家居物件来控制小球的想法延续了下来。按最初分工，我负责概念和交互，Mengyang 负责空间和模型，Pengran 负责电路和倾斜机构。"
  },
  {
    "slide": 3,
    "title": "Building the House",
    "speaker": "A",
    "speaker_name": "Jingjun Jiang",
    "seconds": 90,
    "en": "Here you can see the model on the worktable and a closer view after the details went in. We carried three things from the concept into the physical build: the white tile pattern, the blue transparent windows, and the scale of the furniture. We used those choices to give the rooms a familiar character. For example, the small television, chair, and objects on the tables suggest what people might have done in those spaces. The blue panels divide the rooms while leaving views into parts of the model. The low green pieces show where the ball can travel. That distinction matters when you are standing over the model and deciding how to move next. Tall partitions create the feeling of rooms, but they can also hide the ball as it moves behind them. Building the house made that trade-off visible in a way the rendering couldn’t. We had to think about the space from where a player would actually stand. Once we had a model to put on the platform, the next question was how to move it reliably. Mengyang will walk us through the tests and changes.",
    "zh": "这里一边是模型还在工作台上的制作过程，另一边是家具和细节装上之后的近景。我们把概念里的白色瓷砖纹理、蓝色透明窗和微缩家具保留在实物中，让房间看起来像人住过的地方。小电视、椅子和桌上的物件暗示着人们在这里怎样生活。蓝色隔断分开房间，同时还能让人看到隔壁的一部分。低矮的绿色挡条界定了小球可以通过的路线。站在模型上方决定怎么操作时，这个区别很重要。高墙围出房间的感觉，但小球滚到墙后，也容易暂时看不见。实体模型让我们意识到这个取舍，还需要从玩家实际站的位置看路线。模型有了之后，下一个问题是怎么带动它。接下来 Mengyang 会介绍测试和调整。"
  },
  {
    "slide": 4,
    "title": "Early Mechanism Tests",
    "speaker": "B",
    "speaker_name": "Mengyang Tang",
    "seconds": 65,
    "en": "We started by separating the movement test from the house model. In this early demo, someone moves the handheld electronics while the gears on the workbench respond. [Play the early demo.] This test let us see the response at the mechanism before the full model was involved. The photo shows another early setup with wooden pieces attached around the servos. When we worked on mounting the platform, we could feel that the wooden attachment wasn’t secure enough. The gears moving on the bench and the house moving as one piece were two different tests. This was the point where we had to reconsider the mount.",
    "zh": "我们先把运动测试和房屋模型分开。在这段早期 demo 里，有人移动手持电子组件，工作台上的齿轮机构跟着响应。[播放早期 demo。] 这让我们先看到机构怎样反应，再考虑把房屋整合上去。照片是另一套早期结构，舵机周围还用木件连接。当我们开始装平台时，发现木制连接固定得不够牢。工作台上能带动齿轮，和真正让整座房屋一起运动，是两项不同的测试。我们在这一步重新考虑了固定方式。"
  },
  {
    "slide": 5,
    "title": "Revising the Mechanism",
    "speaker": "B",
    "speaker_name": "Mengyang Tang",
    "seconds": 80,
    "en": "The photo on the left shows how we started. We used wooden pieces to mount the servos. That made it easy to try different positions, but the attachment did not hold securely enough to support the moving house. [Press Right to reveal the revised mount.] We adapted a metal kit that originally had three servos. We used two and remounted the upper bracket at a right angle to its original position. [Press Right to reveal the summary.] With this arrangement, one servo tips the house front to back and the other tips it left to right. The 90 degrees describes the mounting position. The tray makes much smaller movements during play. The metal support carried the weight of the assembled house better than the wooden mount. You can see the bracket under the floor, where it joins the moving platform to the base. With that connection in place, we could test with the full model attached.",
    "zh": "左图是最初的做法。我们用木件固定舵机，方便试不同的位置，但固定不够牢，托住活动房屋时有问题。[按右键显示改造后的支架。] 我们换了一个原本配三个舵机的金属云台，只用其中两个，再把上部支架相对原来的方向转装 90 度。[按右键显示小结。] 这样一个舵机控制前后倾斜，另一个控制左右倾斜。90 度说的是装配时支架的方向，实际玩时平台的倾角小得多。金属支架比原来的木制固定件更能托住装好布景的房屋。照片上可以看到支架在地板下方，连着活动平台和底座。固定好之后，我们才可以带着整个房屋进行测试。"
  },
  {
    "slide": 6,
    "title": "From Radio to TV",
    "speaker": "B",
    "speaker_name": "Mengyang Tang",
    "seconds": 45,
    "en": "We also changed the controller itself. The proposal showed a radio, and the final version uses this blue television-shaped case. The image on its front echoes the building facades that informed the house model. It carries the same blue and white details into the object the player holds. The photo on the right shows the motion sensor, control board, and USB power inside the case. The player moves the whole case to give the input. The knobs and screen graphic are part of the appearance. Pengran will show what that movement does to the model.",
    "zh": "手柄也有变化。Proposal 里画的是收音机，最终用的是这个蓝色电视外壳。正面放的楼房图像呼应了模型参考的建筑外观，把蓝窗和白墙的视觉线索也带到了玩家手里。右边可以看到外壳内部的感应模块、控制板和 USB 电源。输入动作是倾斜整个外壳，旋钮和屏幕图案属于外观。接下来 Pengran 来讲这个动作怎样带动房屋。"
  },
  {
    "slide": 7,
    "title": "The Final Interaction",
    "speaker": "C",
    "speaker_name": "Pengran Chen",
    "seconds": 65,
    "en": "Here is the whole installation. There are three things to watch when someone plays. First, the player changes the angle of the blue television. The sensor inside reads that change. [Press Right to reveal the platform.] Two servos move the platform. One tips it front to back, and the other tips it left to right. [Press Right to reveal the ball.] The ball moves because gravity pulls it towards the lower side. The player watches where it goes and adjusts their hands again. That is the control loop we brought together in the physical prototype. Small changes of angle can be enough to alter the direction, especially near a corner. It is also why the view of the route matters. When the ball slips behind a wall, it gets harder to know how to correct your next movement. The video shows a few of these adjustments in the same shot.",
    "zh": "这是整套装置。实际玩的时候可以看三个动作。 首先，玩家改变蓝色电视手柄的角度，里面的感应模块读取变化。[按右键显示平台。] 两个舵机带动房屋平台，一个负责前后倾斜，另一个负责左右倾斜。[按右键显示小球。] 小球在重力作用下往较低的一侧滚，玩家看它往哪里走，再调整手里的角度。这就是我们在实体原型里连起来的操控过程。特别是在转弯附近，一点角度变化就可能改变方向，所以能不能看清路线也很重要。小球滚到墙后，玩家就比较难判断下一次该怎样调整。等一下的视频会把这些动作放在同一个画面里。"
  },
  {
    "slide": 8,
    "title": "Demo",
    "speaker": "C",
    "speaker_name": "Pengran Chen",
    "seconds": 60,
    "en": "The blue television is on the left of the frame, and the house is on the right. Watch the top edge of the house as the controller changes angle. [Play the full 20-second clip.] The house changes angle several times while the player holds the controller. You can see the ball in parts of the clip, especially in the back area of the maze. It passes behind the miniature interior in other moments, which is easier to understand once you see the physical scale of the model.",
    "zh": "画面左边是蓝色电视手柄，右边是房屋。手柄改变角度时，可以看房屋上沿怎么跟着动。[播放约 20 秒的完整实拍。] 操作者手持电视调整姿态时，房屋连续改变了几次倾角。后侧迷宫的部分画面可以看到小球，也有一些时候它会被微缩室内的隔墙挡住。看过实体模型的大小之后，就比较容易理解这个问题。"
  },
  {
    "slide": 9,
    "title": "Reflection and Further Development",
    "speaker": "C",
    "speaker_name": "Pengran Chen",
    "seconds": 85,
    "en": "The most useful change we made was to test the moving parts with the actual house attached. When we were just looking at the gears on the bench, their movement was easy to see. Once the house was on top, how we supported it became just as important as how we controlled it. Reworking the bracket made it possible to bring the model and controller together for the demonstration. There is another lesson in how you see the route. The walls and the objects make the house feel familiar, and they also change what you can see of a rolling ball. We would test some lower partitions or clearer sightlines if we developed the maze further. We also still want the old objects to respond to the ball. The light and opening-passage ideas remain future work. We would start with one object and see whether its response is easy to notice during play. For this presentation, the result we can show is the house moving with the handheld television and the ball moving within that space. Thank you.",
    "zh": "最有帮助的一步，是把真正的房屋装上去再测试整套运动结构。在工作台上看齿轮时，很容易看清它在动。房屋装上以后，怎么托住它和怎么控制它变得一样重要。改造支架之后，我们才能把模型和手柄整合起来做这次演示。另一个发现和视线有关。墙和旧物让空间像一间家，也会影响玩家看小球。如果继续做，我们想测试低一些的隔断，或让几个关键转弯更容易看见。原来希望小球碰到旧物时有灯光或开路的回应，这部分还是后续工作。可以先只做一个物件，看看玩家能不能注意到反馈。这次实际展示的是手持电视带动房屋倾斜，小球也在这个空间里随之移动。谢谢。"
  }
];
