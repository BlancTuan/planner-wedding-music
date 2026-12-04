export const BRAND_NAME = "Wedding Music Planner";
export const YEAR_TOKEN = "{{year}}";

export type InfoBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "closing"; text: string };

export type InfoSubsection = { id: string; heading: string; blocks: InfoBlock[] };

export type InfoSection = {
  id: string;
  heading: string;
  blocks: InfoBlock[];
  children?: InfoSubsection[];
};

export type InfoPage = {
  slug: "gioi-thieu" | "dieu-khoan-su-dung" | "chinh-sach-bao-mat" | "ban-quyen";
  href: string;
  navLabel: string;
  breadcrumb: string;
  heading: string;
  documentTitle: string;
  description: string;
  intro: InfoBlock[];
  sections: InfoSection[];
  closing?: InfoBlock;
};

const p = (text: string): InfoBlock => ({ kind: "p", text });
const list = (...items: string[]): InfoBlock => ({ kind: "list", items });
const closing = (text: string): InfoBlock => ({ kind: "closing", text });

const about: InfoPage = {
  slug: "gioi-thieu",
  href: "/gioi-thieu",
  navLabel: "Giới thiệu",
  breadcrumb: "Giới thiệu",
  heading: "Giới thiệu Wedding Music Planner",
  documentTitle: "Giới thiệu | Wedding Music Planner",
  description:
    "Wedding Music Planner giúp các cặp đôi lập kế hoạch, chỉnh sửa, cắt nhạc, sắp xếp trình tự buổi lễ và chuẩn bị gói âm nhạc bàn giao cho ngày cưới.",
  intro: [],
  sections: [
    {
      id: "am-nhac-hoan-hao",
      heading: "Âm nhạc hoàn hảo cho ngày trọng đại của bạn",
      blocks: [
        p(
          "Mỗi câu chuyện tình yêu đều có những giai điệu riêng. Và trong ngày cưới, âm nhạc không chỉ đơn thuần là những bài hát được phát lên, mà còn là một phần của cảm xúc, kỷ niệm và những khoảnh khắc đáng nhớ.",
        ),
        p(
          "Wedding Music Planner được tạo ra với mong muốn giúp các cặp đôi chuẩn bị âm nhạc cho ngày cưới một cách đơn giản, chủ động và thuận tiện hơn.",
        ),
        p(
          "Thay vì phải quản lý danh sách bài hát trên nhiều ứng dụng, ghi chú thời điểm phát nhạc hoặc gửi từng tệp riêng lẻ cho người phụ trách âm thanh, bạn có thể thực hiện mọi công việc chuẩn bị ngay trên một nền tảng.",
        ),
      ],
    },
    {
      id: "co-the-giup-gi",
      heading: "Wedding Music Planner có thể giúp bạn những gì?",
      blocks: [],
      children: [
        {
          id: "lap-ke-hoach-am-nhac",
          heading: "1. Lập kế hoạch âm nhạc",
          blocks: [
            p("Tạo và quản lý danh sách các bài hát dự kiến sử dụng trong lễ cưới."),
            p(
              "Lựa chọn những giai điệu phù hợp cho từng khoảnh khắc như đón khách, cô dâu tiến vào lễ đường, trao nhẫn, phát biểu hoặc kết thúc buổi lễ.",
            ),
          ],
        },
        {
          id: "chinh-sua-va-cat-nhac",
          heading: "2. Chỉnh sửa và cắt nhạc",
          blocks: [
            p("Không phải lúc nào bạn cũng cần sử dụng toàn bộ bài hát."),
            p(
              "Wedding Music Planner cung cấp công cụ hỗ trợ lựa chọn và chỉnh sửa những đoạn nhạc phù hợp với thời lượng và nội dung của từng phần trong lễ cưới.",
            ),
            p("Bạn có thể nghe thử, điều chỉnh và lưu lại bản cắt để sử dụng trong kế hoạch của mình."),
          ],
        },
        {
          id: "sap-xep-trinh-tu",
          heading: "3. Sắp xếp trình tự buổi lễ",
          blocks: [
            p("Quản lý âm nhạc theo trình tự diễn ra của lễ cưới."),
            p(
              "Mỗi phần của buổi lễ có thể được liên kết với những bài hát đã chuẩn bị, giúp bạn dễ dàng hình dung và kiểm soát toàn bộ chương trình.",
            ),
          ],
        },
        {
          id: "chuan-bi-va-ban-giao",
          heading: "4. Chuẩn bị và bàn giao âm nhạc",
          blocks: [
            p(
              "Sau khi hoàn thiện kế hoạch, bạn có thể chuẩn bị gói âm nhạc để bàn giao cho người phụ trách âm thanh hoặc đơn vị tổ chức sự kiện.",
            ),
            p(
              "Các bài hát và thông tin liên quan được sắp xếp nhằm hỗ trợ quá trình chuẩn bị và vận hành buổi lễ thuận tiện hơn.",
            ),
          ],
        },
      ],
    },
    {
      id: "su-menh",
      heading: "Sứ mệnh của chúng tôi",
      blocks: [
        p(
          "Chúng tôi tin rằng công nghệ nên giúp việc chuẩn bị đám cưới trở nên nhẹ nhàng hơn, để các cặp đôi có thêm thời gian tận hưởng hành trình đặc biệt của mình.",
        ),
        p(
          "Wedding Music Planner hướng đến việc trở thành một công cụ đơn giản, hữu ích và dễ sử dụng cho bất kỳ ai đang chuẩn bị âm nhạc cho ngày cưới.",
        ),
      ],
    },
    {
      id: "moi-khoanh-khac-co-giai-dieu",
      heading: "Để mỗi khoảnh khắc đều có giai điệu của riêng mình",
      blocks: [
        p(
          "Từ bản nhạc đầu tiên khi khách mời bước vào, đến giai điệu vang lên trong khoảnh khắc cô dâu và chú rể trao nhau lời hẹn ước, mỗi bài hát đều có thể trở thành một phần của kỷ niệm.",
        ),
        p("Hãy để Wedding Music Planner đồng hành cùng bạn trong việc chuẩn bị những giai điệu ấy."),
      ],
    },
  ],
  closing: closing("Your love story, your perfect soundtrack."),
};

const terms: InfoPage = {
  slug: "dieu-khoan-su-dung",
  href: "/dieu-khoan-su-dung",
  navLabel: "Điều khoản sử dụng",
  breadcrumb: "Điều khoản sử dụng",
  heading: "Điều khoản sử dụng",
  documentTitle: "Điều khoản sử dụng | Wedding Music Planner",
  description:
    "Điều khoản sử dụng Wedding Music Planner: phạm vi dịch vụ, tài khoản, nội dung âm nhạc, bản quyền, lưu trữ dữ liệu và trách nhiệm của người dùng.",
  intro: [
    p("Chào mừng bạn đến với Wedding Music Planner."),
    p(
      "Vui lòng đọc các điều khoản dưới đây trước khi sử dụng website. Việc truy cập hoặc sử dụng dịch vụ đồng nghĩa với việc bạn đồng ý tuân thủ các điều khoản này trong phạm vi pháp luật cho phép.",
    ),
  ],
  sections: [
    {
      id: "gioi-thieu-dich-vu",
      heading: "1. Giới thiệu dịch vụ",
      blocks: [
        p(
          "Wedding Music Planner là nền tảng hỗ trợ người dùng lập kế hoạch, quản lý, chỉnh sửa và sắp xếp âm nhạc phục vụ lễ cưới hoặc các sự kiện liên quan.",
        ),
        p("Các chức năng có thể bao gồm:"),
        list(
          "Tạo và quản lý kế hoạch âm nhạc.",
          "Tìm kiếm và lựa chọn bài hát.",
          "Tải lên các tệp âm thanh được hỗ trợ.",
          "Cắt và chỉnh sửa âm thanh.",
          "Sắp xếp trình tự phát nhạc.",
          "Nghe thử và quản lý các bản cắt.",
          "Xuất dữ liệu và chuẩn bị gói bàn giao âm nhạc.",
        ),
        p("Một số chức năng có thể thay đổi hoặc được cập nhật trong quá trình phát triển dịch vụ."),
      ],
    },
    {
      id: "tai-khoan-nguoi-dung",
      heading: "2. Tài khoản người dùng",
      blocks: [
        p("Người dùng có thể sử dụng phương thức đăng nhập bằng Google nếu được website hỗ trợ."),
        p("Bạn có trách nhiệm bảo vệ quyền truy cập tài khoản của mình và sử dụng dịch vụ một cách hợp pháp."),
        p("Bạn không được cố ý truy cập tài khoản hoặc dữ liệu của người dùng khác khi chưa được cho phép."),
        p("Nếu phát hiện hoạt động bất thường liên quan đến tài khoản, bạn nên liên hệ với bộ phận hỗ trợ của website."),
      ],
    },
    {
      id: "quyen-su-dung-dich-vu",
      heading: "3. Quyền sử dụng dịch vụ",
      blocks: [
        p("Wedding Music Planner cung cấp các công cụ nhằm hỗ trợ quá trình chuẩn bị và quản lý âm nhạc."),
        p(
          "Người dùng được sử dụng các chức năng của website cho những mục đích hợp pháp và phù hợp với các điều khoản hiện hành.",
        ),
        p(
          "Việc sử dụng dịch vụ không đồng nghĩa với việc người dùng được chuyển giao quyền sở hữu đối với phần mềm, giao diện hoặc các tài sản trí tuệ của nền tảng.",
        ),
      ],
    },
    {
      id: "noi-dung-am-nhac-va-ban-quyen",
      heading: "4. Nội dung âm nhạc và bản quyền",
      blocks: [
        p(
          "Người dùng chịu trách nhiệm bảo đảm mình có quyền cần thiết đối với các bài hát, bản ghi âm và nội dung được tải lên, chỉnh sửa, sao chép hoặc chia sẻ thông qua website.",
        ),
        p(
          "Wedding Music Planner không sở hữu bản quyền đối với các bài hát do bên thứ ba cung cấp hoặc do người dùng tải lên.",
        ),
        p(
          "Việc hỗ trợ cắt, chỉnh sửa hoặc xuất tệp âm thanh không đồng nghĩa với việc nền tảng cấp giấy phép sử dụng hoặc phân phối những nội dung có bản quyền.",
        ),
        p(
          "Người dùng cần tuân thủ quy định về sở hữu trí tuệ và các điều khoản áp dụng của nguồn cung cấp nội dung, bao gồm YouTube hoặc các nền tảng bên thứ ba nếu có sử dụng.",
        ),
      ],
    },
    {
      id: "noi-dung-do-nguoi-dung-cung-cap",
      heading: "5. Nội dung do người dùng cung cấp",
      blocks: [
        p("Người dùng giữ các quyền hợp pháp của mình đối với nội dung do họ tạo hoặc tải lên."),
        p(
          "Người dùng cho phép Wedding Music Planner xử lý dữ liệu và tệp được cung cấp trong phạm vi cần thiết để thực hiện các chức năng mà họ yêu cầu, phù hợp với Chính sách bảo mật.",
        ),
        p(
          "Người dùng không được tải lên hoặc sử dụng nội dung vi phạm pháp luật, xâm phạm quyền của bên thứ ba hoặc gây ảnh hưởng đến hoạt động của hệ thống.",
        ),
      ],
    },
    {
      id: "luu-tru-va-quan-ly-du-lieu",
      heading: "6. Lưu trữ và quản lý dữ liệu",
      blocks: [
        p(
          "Wedding Music Planner có thể sử dụng hệ thống lưu trữ để duy trì kế hoạch, thông tin bài hát và dữ liệu chỉnh sửa.",
        ),
        p("Các tệp âm thanh tạm thời và dữ liệu đã lưu có thể có cách thức quản lý và thời hạn lưu trữ khác nhau."),
        p("Người dùng nên chủ động lưu giữ các bản sao quan trọng của gói âm nhạc đã hoàn thiện."),
        p("Thông tin cụ thể về việc xử lý dữ liệu được trình bày trong Chính sách bảo mật."),
      ],
    },
    {
      id: "hanh-vi-khong-duoc-phep",
      heading: "7. Hành vi không được phép",
      blocks: [
        p("Người dùng không được:"),
        list(
          "Sử dụng website cho hoạt động trái pháp luật.",
          "Cố ý xâm phạm quyền sở hữu trí tuệ.",
          "Tấn công, phá hoại hoặc làm gián đoạn hệ thống.",
          "Tìm cách truy cập trái phép dữ liệu của người khác.",
          "Phát tán mã độc hoặc các nội dung gây nguy hiểm.",
          "Lạm dụng tài nguyên hệ thống gây ảnh hưởng đến chất lượng dịch vụ.",
        ),
      ],
    },
    {
      id: "tinh-san-co-cua-dich-vu",
      heading: "8. Tính sẵn có của dịch vụ",
      blocks: [
        p("Chúng tôi hướng đến việc duy trì hoạt động ổn định của website."),
        p(
          "Tuy nhiên, dịch vụ có thể bị gián đoạn do bảo trì, cập nhật, sự cố kỹ thuật hoặc những nguyên nhân nằm ngoài khả năng kiểm soát hợp lý.",
        ),
        p("Chúng tôi không bảo đảm rằng tất cả chức năng luôn hoạt động liên tục hoặc không phát sinh lỗi."),
      ],
    },
    {
      id: "gioi-han-trach-nhiem",
      heading: "9. Giới hạn trách nhiệm",
      blocks: [
        p(
          "Trong phạm vi pháp luật cho phép, Wedding Music Planner không chịu trách nhiệm đối với những thiệt hại phát sinh từ việc người dùng sử dụng nội dung âm nhạc không có quyền hợp pháp hoặc vi phạm điều khoản của bên thứ ba.",
        ),
        p("Các giới hạn trách nhiệm trong điều khoản này không loại trừ những nghĩa vụ bắt buộc theo pháp luật áp dụng."),
      ],
    },
    {
      id: "thay-doi-dieu-khoan",
      heading: "10. Thay đổi điều khoản",
      blocks: [
        p(
          "Chúng tôi có thể cập nhật Điều khoản sử dụng để phản ánh những thay đổi về tính năng, hoạt động dịch vụ hoặc yêu cầu pháp lý.",
        ),
        p("Các thay đổi quan trọng sẽ được thông báo bằng phương thức phù hợp."),
      ],
    },
    {
      id: "lien-he",
      heading: "11. Liên hệ",
      blocks: [
        p(
          "Nếu có câu hỏi hoặc góp ý liên quan đến Điều khoản sử dụng, vui lòng liên hệ với Wedding Music Planner qua kênh hỗ trợ chính thức được công bố trên website.",
        ),
      ],
    },
  ],
};

const privacy: InfoPage = {
  slug: "chinh-sach-bao-mat",
  href: "/chinh-sach-bao-mat",
  navLabel: "Chính sách bảo mật",
  breadcrumb: "Chính sách bảo mật",
  heading: "Chính sách bảo mật",
  documentTitle: "Chính sách bảo mật | Wedding Music Planner",
  description:
    "Chính sách bảo mật Wedding Music Planner: dữ liệu được thu thập, mục đích sử dụng, đăng nhập bằng Google, lưu trữ, cookie, dịch vụ bên thứ ba và quyền của người dùng.",
  intro: [
    p(
      "Wedding Music Planner tôn trọng quyền riêng tư của người dùng và hướng đến việc xử lý dữ liệu cá nhân một cách minh bạch, an toàn và có trách nhiệm.",
    ),
    p(
      "Chính sách này giải thích những loại dữ liệu có thể được thu thập, mục đích sử dụng và các lựa chọn của người dùng khi sử dụng nền tảng.",
    ),
  ],
  sections: [
    {
      id: "thong-tin-duoc-thu-thap",
      heading: "1. Thông tin được thu thập",
      blocks: [
        p("Tùy vào các chức năng người dùng sử dụng, Wedding Music Planner có thể xử lý những thông tin sau:"),
      ],
      children: [
        {
          id: "thong-tin-tai-khoan",
          heading: "Thông tin tài khoản",
          blocks: [
            p(
              "Khi đăng nhập bằng Google, hệ thống nhận các thông tin được Google cung cấp theo quyền mà người dùng cho phép, gồm:",
            ),
            list("Tên hiển thị.", "Địa chỉ email.", "Ảnh đại diện.", "Mã định danh tài khoản Google."),
          ],
        },
        {
          id: "du-lieu-ke-hoach",
          heading: "Dữ liệu kế hoạch âm nhạc",
          blocks: [
            p("Hệ thống có thể lưu trữ:"),
            list(
              "Tên kế hoạch.",
              "Danh sách bài hát, danh sách phát và thư viện nhạc của bạn.",
              "Thông tin bản cắt.",
              "Thời điểm bắt đầu và kết thúc của đoạn nhạc.",
              "Trình tự các phần của lễ cưới.",
              "Các thông tin cấu hình và chỉnh sửa liên quan.",
            ),
          ],
        },
        {
          id: "du-lieu-am-thanh",
          heading: "Dữ liệu âm thanh",
          blocks: [
            p("Khi sử dụng các chức năng chỉnh sửa, hệ thống có thể xử lý:"),
            list(
              "Tệp âm thanh do người dùng tải lên.",
              "Tệp âm thanh từ các nguồn được hỗ trợ.",
              "Liên kết và thông tin mô tả (như tiêu đề, tên kênh, ảnh thu nhỏ) của nội dung nhập từ nguồn được hỗ trợ.",
              "Bản cắt và dữ liệu xử lý liên quan.",
              "Thông tin cần thiết để tạo tệp xuất hoặc gói bàn giao.",
            ),
          ],
        },
        {
          id: "du-lieu-ky-thuat",
          heading: "Dữ liệu kỹ thuật",
          blocks: [
            p(
              "Hệ thống xử lý thông tin phiên đăng nhập (mã phiên được lưu dưới dạng mã băm cùng thời hạn phiên) và có thể xử lý dữ liệu kỹ thuật cần thiết để vận hành, bảo mật và khắc phục sự cố, tùy vào cấu hình thực tế của ứng dụng và nhà cung cấp hạ tầng.",
            ),
          ],
        },
      ],
    },
    {
      id: "muc-dich-su-dung-du-lieu",
      heading: "2. Mục đích sử dụng dữ liệu",
      blocks: [
        p("Chúng tôi xử lý thông tin nhằm:"),
        list(
          "Xác thực và duy trì tài khoản người dùng.",
          "Cung cấp các chức năng của website.",
          "Lưu và cập nhật kế hoạch âm nhạc.",
          "Xử lý các yêu cầu chỉnh sửa âm thanh.",
          "Tạo tệp và gói bàn giao.",
          "Khắc phục sự cố kỹ thuật.",
          "Cải thiện tính ổn định và an toàn của dịch vụ.",
        ),
        p(
          "Dữ liệu cá nhân không được sử dụng cho những mục đích không tương thích với thông tin đã công bố nếu thiếu cơ sở pháp lý phù hợp.",
        ),
      ],
    },
    {
      id: "dang-nhap-bang-google",
      heading: "3. Đăng nhập bằng Google",
      blocks: [
        p("Wedding Music Planner sử dụng Google Sign-In để xác thực người dùng."),
        p("Quá trình đăng nhập được thực hiện thông qua cơ chế xác thực do Google hỗ trợ."),
        p(
          "Ứng dụng chỉ yêu cầu quyền đăng nhập cơ bản (thông tin định danh, địa chỉ email và hồ sơ cơ bản), và thông tin tài khoản nhận được phụ thuộc vào những quyền mà bạn cho phép.",
        ),
        p("Việc sử dụng Google Sign-In cũng chịu sự điều chỉnh của các chính sách có liên quan của Google."),
      ],
    },
    {
      id: "luu-tru-du-lieu",
      heading: "4. Lưu trữ dữ liệu",
      blocks: [
        p("Dữ liệu kế hoạch, thư viện và cấu hình chỉnh sửa được lưu trong hệ thống cơ sở dữ liệu của ứng dụng."),
        p(
          "Tệp âm thanh bạn lưu vào thư viện, bản cắt đã xuất và gói bàn giao được lưu trong kho lưu trữ tệp của ứng dụng và được giữ cho đến khi bị xóa, bao gồm khi bạn xóa tài khoản.",
        ),
        p(
          "Tệp trong phiên chỉnh sửa tạm thời là dữ liệu tạm. Phiên này tự hết hạn sau một khoảng thời gian không hoạt động, và tệp tạm được dọn dẹp khi phiên hết hạn.",
        ),
        p(
          "Bạn có thể xóa tài khoản tại trang Tài khoản sau khi đăng nhập. Khi bạn xác nhận, tài khoản cùng kế hoạch, thư viện và các tệp liên quan của bạn sẽ bị xóa khỏi hệ thống của ứng dụng.",
        ),
        p(
          "Thời hạn lưu giữ cụ thể của bản sao lưu và nhật ký do nhà cung cấp hạ tầng quản lý (nếu có) hiện chưa được công bố.",
        ),
      ],
    },
    {
      id: "bao-mat-thong-tin",
      heading: "5. Bảo mật thông tin",
      blocks: [
        p(
          "Chúng tôi hướng đến việc áp dụng các biện pháp kỹ thuật và tổ chức phù hợp nhằm hạn chế truy cập trái phép, thất thoát hoặc sử dụng dữ liệu sai mục đích.",
        ),
        p(
          "Các biện pháp bảo vệ có thể bao gồm kiểm soát truy cập, xác thực người dùng và cơ chế bảo vệ dữ liệu theo cấu hình thực tế.",
        ),
        p("Tuy nhiên, không có hệ thống truyền tải hoặc lưu trữ dữ liệu trực tuyến nào có thể bảo đảm an toàn tuyệt đối."),
      ],
    },
    {
      id: "cookie-va-phien-dang-nhap",
      heading: "6. Cookie và phiên đăng nhập",
      blocks: [
        p(
          "Website sử dụng cookie để duy trì trạng thái đăng nhập và bảo đảm các chức năng cần thiết hoạt động. Cookie phiên đăng nhập có hiệu lực tối đa 14 ngày, và một số cookie ngắn hạn được dùng trong quá trình đăng nhập bằng Google.",
        ),
        p("Việc sử dụng những công nghệ này phải phù hợp với mục đích và cấu hình thực tế của ứng dụng."),
        p(
          "Nếu website sử dụng cookie không thiết yếu, các thông tin và lựa chọn liên quan cần được cung cấp theo yêu cầu pháp luật áp dụng.",
        ),
      ],
    },
    {
      id: "dich-vu-ben-thu-ba",
      heading: "7. Dịch vụ bên thứ ba",
      blocks: [
        p("Wedding Music Planner có thể sử dụng các dịch vụ bên thứ ba để hỗ trợ hoạt động, chẳng hạn:"),
        list(
          "Google để xác thực người dùng.",
          "YouTube để lấy thông tin và nhập âm thanh từ liên kết do bạn cung cấp.",
          "Nhà cung cấp cơ sở dữ liệu.",
          "Nhà cung cấp dịch vụ lưu trữ.",
          "Nhà cung cấp hạ tầng triển khai.",
          "Các dịch vụ kỹ thuật khác được tích hợp trong ứng dụng.",
        ),
        p("Những nhà cung cấp này có thể xử lý dữ liệu trong phạm vi cần thiết để cung cấp dịch vụ liên quan."),
      ],
    },
    {
      id: "quyen-cua-nguoi-dung",
      heading: "8. Quyền của người dùng",
      blocks: [
        p("Tùy theo pháp luật áp dụng, người dùng có thể có quyền:"),
        list(
          "Yêu cầu truy cập thông tin cá nhân.",
          "Yêu cầu sửa đổi thông tin không chính xác.",
          "Yêu cầu xóa thông tin cá nhân.",
          "Rút lại sự đồng ý trong những trường hợp phù hợp.",
          "Yêu cầu cung cấp thông tin về hoạt động xử lý dữ liệu.",
          "Thực hiện các quyền khác theo quy định pháp luật.",
        ),
        p("Một số yêu cầu có thể cần xác minh danh tính trước khi được xử lý."),
      ],
    },
    {
      id: "quyen-rieng-tu-cua-tre-em",
      heading: "9. Quyền riêng tư của trẻ em",
      blocks: [
        p("Wedding Music Planner không được thiết kế dành riêng cho trẻ em."),
        p(
          "Việc thu thập và xử lý dữ liệu liên quan đến trẻ em, nếu phát sinh, phải tuân thủ các quy định pháp luật áp dụng.",
        ),
      ],
    },
    {
      id: "thay-doi-chinh-sach",
      heading: "10. Thay đổi Chính sách bảo mật",
      blocks: [
        p(
          "Chúng tôi có thể cập nhật Chính sách bảo mật khi có thay đổi trong chức năng, hoạt động xử lý dữ liệu hoặc yêu cầu pháp lý.",
        ),
        p("Những thay đổi quan trọng sẽ được thông báo bằng phương thức phù hợp."),
      ],
    },
    {
      id: "lien-he-ve-quyen-rieng-tu",
      heading: "11. Liên hệ về quyền riêng tư",
      blocks: [
        p(
          "Nếu bạn có câu hỏi hoặc yêu cầu liên quan đến dữ liệu cá nhân, vui lòng liên hệ với Wedding Music Planner qua kênh hỗ trợ chính thức được công bố trên website.",
        ),
      ],
    },
  ],
};

const copyright: InfoPage = {
  slug: "ban-quyen",
  href: "/ban-quyen",
  navLabel: "Bản quyền",
  breadcrumb: "Bản quyền",
  heading: "Chính sách bản quyền",
  documentTitle: "Bản quyền | Wedding Music Planner",
  description:
    "Chính sách bản quyền Wedding Music Planner: quyền sở hữu nền tảng, bản quyền âm nhạc, trách nhiệm của người dùng và cách báo cáo vi phạm bản quyền.",
  intro: [
    p(`© ${YEAR_TOKEN} Wedding Music Planner. All rights reserved.`),
    p("Wedding Music Planner tôn trọng quyền sở hữu trí tuệ của các cá nhân, tổ chức và chủ sở hữu nội dung."),
    p(
      "Chính sách này giải thích quyền sở hữu đối với nền tảng, nội dung âm nhạc và trách nhiệm của người dùng khi sử dụng dịch vụ.",
    ),
  ],
  sections: [
    {
      id: "ban-quyen-nen-tang",
      heading: "1. Bản quyền nền tảng",
      blocks: [
        p(
          "Các thành phần do Wedding Music Planner tự phát triển, bao gồm giao diện, thiết kế, mã nguồn, nội dung và các tính năng phần mềm, thuộc quyền sở hữu của chủ sở hữu dự án.",
        ),
        p(
          "Các thành phần mã nguồn mở, thư viện hoặc tài nguyên của bên thứ ba được sử dụng theo những giấy phép tương ứng.",
        ),
        p("Không được sao chép, phân phối hoặc khai thác trái phép các thành phần thuộc quyền sở hữu của dự án."),
      ],
    },
    {
      id: "ban-quyen-am-nhac",
      heading: "2. Bản quyền âm nhạc",
      blocks: [
        p(
          "Wedding Music Planner không tuyên bố sở hữu bản quyền đối với các bài hát, bản ghi âm hoặc tác phẩm âm nhạc của bên thứ ba được người dùng sử dụng trên nền tảng.",
        ),
        p(
          "Quyền sở hữu những nội dung này thuộc về tác giả, nhà sản xuất, đơn vị phát hành hoặc các chủ thể nắm giữ quyền hợp pháp tương ứng.",
        ),
      ],
    },
    {
      id: "trach-nhiem-cua-nguoi-dung",
      heading: "3. Trách nhiệm của người dùng",
      blocks: [
        p(
          "Người dùng có trách nhiệm bảo đảm rằng mình có quyền hợp pháp để thực hiện các hành động liên quan đến nội dung âm nhạc, bao gồm:",
        ),
        list(
          "Tải lên.",
          "Sao chép.",
          "Chỉnh sửa và cắt ghép.",
          "Tải xuống.",
          "Phát công khai.",
          "Chia sẻ hoặc phân phối.",
        ),
        p("Việc sử dụng nội dung cho mục đích cá nhân không mặc nhiên bảo đảm được miễn trừ mọi nghĩa vụ bản quyền."),
      ],
    },
    {
      id: "chinh-sua-va-cat-nhac",
      heading: "4. Chỉnh sửa và cắt nhạc",
      blocks: [
        p("Wedding Music Planner cung cấp các công cụ kỹ thuật hỗ trợ chỉnh sửa âm thanh."),
        p(
          "Việc một bài hát có thể được cắt hoặc chỉnh sửa bằng công cụ của website không đồng nghĩa với việc người dùng được cấp quyền tạo tác phẩm phái sinh, sao chép hoặc phân phối bản ghi âm đó.",
        ),
        p("Người dùng có trách nhiệm xác định những quyền và giấy phép cần thiết trước khi sử dụng nội dung."),
      ],
    },
    {
      id: "noi-dung-youtube-ben-thu-ba",
      heading: "5. Nội dung từ YouTube và nền tảng bên thứ ba",
      blocks: [
        p(
          "Các bài hát, video hoặc nội dung có nguồn gốc từ YouTube và các nền tảng khác vẫn chịu sự điều chỉnh của quyền sở hữu trí tuệ và các điều khoản của dịch vụ tương ứng.",
        ),
        p(
          "Wedding Music Planner không liên kết chính thức, được tài trợ hoặc được chứng thực bởi YouTube, Google hay bất kỳ nền tảng bên thứ ba nào, trừ khi có công bố riêng.",
        ),
        p(
          "Việc tích hợp một nguồn nội dung không có nghĩa nền tảng đó cho phép mọi hình thức tải xuống, chỉnh sửa hoặc phân phối lại.",
        ),
      ],
    },
    {
      id: "goi-ban-giao-am-nhac",
      heading: "6. Gói bàn giao âm nhạc",
      blocks: [
        p(
          "Chức năng xuất tệp và tạo gói ZIP được xây dựng nhằm hỗ trợ người dùng tổ chức và bàn giao những nội dung âm nhạc mà họ có quyền sử dụng.",
        ),
        p(
          "Wedding Music Planner không cấp thêm quyền sở hữu hoặc quyền khai thác thương mại đối với các tác phẩm được đưa vào gói bàn giao.",
        ),
      ],
    },
    {
      id: "bao-cao-vi-pham-ban-quyen",
      heading: "7. Báo cáo vi phạm bản quyền",
      blocks: [
        p("Chúng tôi tôn trọng các yêu cầu hợp lệ từ chủ sở hữu quyền."),
        p(
          "Nếu bạn cho rằng nội dung được lưu trữ hoặc cung cấp qua nền tảng xâm phạm quyền sở hữu trí tuệ của mình, vui lòng gửi yêu cầu thông qua kênh liên hệ bản quyền chính thức của website.",
        ),
        p("Yêu cầu nên bao gồm:"),
        list(
          "Thông tin người yêu cầu.",
          "Thông tin về tác phẩm được bảo hộ.",
          "Vị trí hoặc đường dẫn của nội dung bị cho là vi phạm.",
          "Mô tả quyền bị xâm phạm.",
          "Thông tin liên hệ để trao đổi và xác minh.",
        ),
        p("Chúng tôi sẽ xem xét các yêu cầu hợp lệ và thực hiện biện pháp phù hợp theo quy định áp dụng."),
      ],
    },
    {
      id: "quyen-duoc-bao-luu",
      heading: "8. Quyền được bảo lưu",
      blocks: [
        p(
          "Tất cả các quyền đối với nền tảng và nội dung thuộc sở hữu của Wedding Music Planner được bảo lưu trong phạm vi pháp luật cho phép.",
        ),
        p("Mọi quyền đối với nội dung của bên thứ ba tiếp tục thuộc về các chủ sở hữu tương ứng."),
      ],
    },
  ],
  closing: closing("Made with ❤️ for your special day."),
};

export const infoPages: Record<InfoPage["slug"], InfoPage> = {
  "gioi-thieu": about,
  "dieu-khoan-su-dung": terms,
  "chinh-sach-bao-mat": privacy,
  "ban-quyen": copyright,
};

export const footerLinks: Array<{ label: string; href: string }> = [about, terms, privacy, copyright].map(
  (page) => ({ label: page.navLabel, href: page.href }),
);

export function withYear(text: string, year: number): string {
  return text.split(YEAR_TOKEN).join(String(year));
}
